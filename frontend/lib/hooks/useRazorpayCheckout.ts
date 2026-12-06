
"use client";

import { useState, useCallback } from "react";
import { settingsService } from "@/lib/services/settings.service";
import { useEntitlementStore } from "@/store/useEntitlementStore";

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface CheckoutOptions {
  planSlug?: string;
  onSuccess?: (message?: string) => void;
  onCancel?: (message: string) => void;
  onError?: (errorMessage: string) => void;
}

export function useRazorpayCheckout() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelMessage, setCancelMessage] = useState<string | null>(null);

  const clearStatus = useCallback(() => {
    setError(null);
    setCancelMessage(null);
  }, []);

  const startCheckout = useCallback(
    async (options?: CheckoutOptions) => {
      setIsProcessing(true);
      setError(null);
      setCancelMessage(null);

      try {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error(
            "Unable to connect to the Razorpay payment gateway. Please check your internet connection."
          );
        }

        // 1. Resolve checkout session from backend
        const checkout = await settingsService.createCheckoutSession(
          options?.planSlug || "premium-tier"
        );

        if (!checkout?.keyId) {
          throw new Error("Invalid checkout configuration returned by billing service.");
        }

        let paymentCompleted = false;
        let paymentFailed = false;

        // 2. Configure Razorpay modal strictly for recurring Subscriptions
        const rzpOptions: any = {
          key: checkout.keyId,
          subscription_id: checkout.subscriptionId,
          name: "Paywatch",
          description: "Paywatch Premium (₹199 / month)",
          prefill: {
            name: checkout.customerName,
            email: checkout.customerEmail,
            contact: checkout.customerContact || "9999999999",
          },
          theme: {
            color: "#2563EB",
          },
          handler: async function (response: any) {
            paymentCompleted = true;
            setIsProcessing(true);
            try {
              // 3. Server-side subscription signature verification
              const verifyRes = await settingsService.verifyPayment({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              });

              // 4. Refresh authoritative entitlements
              await useEntitlementStore.getState().fetchEntitlements();

              options?.onSuccess?.(
                verifyRes.message || "Payment verified! Paywatch Premium is now active."
              );
            } catch (verifyErr: any) {
              const errMsg =
                verifyErr.response?.data?.error ||
                verifyErr.message ||
                "Payment verification failed on server. Please contact support if charged.";
              setError(errMsg);
              options?.onError?.(errMsg);
            } finally {
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
              if (!paymentCompleted && !paymentFailed) {
                const msg =
                  "Payment cancelled — you were not charged. You can upgrade anytime.";
                setCancelMessage(msg);
                options?.onCancel?.(msg);
              }
            },
          },
        };

        const rzp = new (window as any).Razorpay(rzpOptions);
        rzp.on("payment.failed", function (resp: any) {
          paymentFailed = true;
          const reason =
            resp.error?.description ||
            resp.error?.reason ||
            "Your bank or card declined the recurring authorization.";
          const failMsg = `Payment failed: ${reason} Please try another card or payment method.`;
          setError(failMsg);
          options?.onError?.(failMsg);
          setIsProcessing(false);
        });

        rzp.open();
      } catch (err: any) {
        const msg =
          err.response?.data?.error || err.message || "Failed to initialize payment session.";
        setError(msg);
        options?.onError?.(msg);
        setIsProcessing(false);
      }
    },
    []
  );

  return {
    startCheckout,
    isProcessing,
    error,
    cancelMessage,
    clearStatus,
  };
}
