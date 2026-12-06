"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  Download,
  ExternalLink,
  Receipt,
  Sparkles,
  AlertCircle,
  XCircle,
  Clock,
  Loader2,
  Calendar,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { apiClient } from "@/lib/api-client";
import { BillingSubscription, BillingInvoice } from "@/lib/types/settings";
import { useToast } from "@/components/settings/Toast";
import { useEntitlementStore } from "@/store/useEntitlementStore";
import { useRazorpayCheckout } from "@/lib/hooks/useRazorpayCheckout";

export default function BillingPage() {
  const { showToast } = useToast();
  const {
    startCheckout,
    isProcessing: isUpgrading,
    error: checkoutError,
    cancelMessage: checkoutCancelledMsg,
    clearStatus: clearCheckoutStatus,
  } = useRazorpayCheckout();
  const [subscription, setSubscription] = useState<BillingSubscription | null>(null);
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const fetchBilling = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [subData, invData] = await Promise.all([
        settingsService.getBillingSubscription(),
        settingsService.getBillingInvoices(),
      ]);
      setSubscription(subData);
      setInvoices(invData);
      useEntitlementStore.getState().fetchEntitlements().catch(() => {});
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load billing details";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBilling();
  }, []);

  const handleUpgradeToPremium = () => {
    startCheckout({
      planSlug: "premium-tier",
      onSuccess: async (msg) => {
        showToast(msg || "Payment verified! Paywatch Premium activated.", "success");
        await fetchBilling();
      },
      onCancel: (msg) => {
        showToast(msg, "info");
      },
      onError: (errMsg) => {
        showToast(errMsg, "error");
      },
    });
  };

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    try {
      const res = await settingsService.cancelSubscription();
      showToast(res.message || "Subscription scheduled to cancel at end of billing cycle.", "info");
      setShowCancelConfirm(false);
      await fetchBilling();
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message || "Failed to cancel subscription", "error");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSyncBilling = async () => {
    setIsSyncing(true);
    try {
      const res = await settingsService.reconcileSubscription();
      showToast(res.message || "Billing status refreshed from payment provider.", "success");
      await fetchBilling();
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message || "Failed to sync billing state", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDownloadInvoice = async (invoice: BillingInvoice) => {
    setDownloadingId(invoice.id);
    try {
      const res = await apiClient.get(`/billing/invoices/${invoice.id}/pdf`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `paywatch-invoice-${invoice.invoiceNumber || invoice.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      showToast("Unable to download invoice receipt", "error");
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading billing information">
        <div className="pw-card p-6 space-y-4">
          <div className="h-6 w-40 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
          <div className="h-28 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
        </div>
        <div className="pw-card p-6 space-y-4">
          <div className="h-6 w-40 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
          <div className="h-20 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pw-card p-8 text-center space-y-4 border-red-200 dark:border-red-900/40">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500">
          <AlertCircle size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Unable to load Paywatch billing
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">{error}</p>
        </div>
        <button
          onClick={fetchBilling}
          className="pw-button-secondary text-xs inline-flex items-center gap-1.5"
        >
          <span>Try again</span>
        </button>
      </div>
    );
  }

  const isFreePlan = !subscription?.plan || subscription.plan === "FREE";
  const isCancelScheduled = Boolean(subscription?.cancelAtPeriodEnd);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Paywatch Plan & Billing
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Manage your personal Paywatch membership, default payment card, and invoice history.
          </p>
        </div>
        {!isFreePlan && (
          <button
            onClick={handleSyncBilling}
            disabled={isSyncing}
            className="pw-button-secondary text-xs inline-flex items-center gap-1.5 shrink-0"
            title="Reconcile billing status with Razorpay"
          >
            {isSyncing ? <Loader2 size={13} className="animate-spin" /> : <Clock size={13} />}
            <span>Sync with Razorpay</span>
          </button>
        )}
      </div>

      {/* Checkout Cancelled / Failed Feedback */}
      {checkoutCancelledMsg && !checkoutError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 shrink-0 text-amber-600" size={17} />
            <div>
              <h4 className="font-bold">Payment cancelled</h4>
              <p className="mt-0.5 text-amber-800">{checkoutCancelledMsg}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearCheckoutStatus}
            className="text-[11px] font-semibold text-amber-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {checkoutError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          <div className="flex items-start gap-2.5">
            <XCircle className="mt-0.5 shrink-0 text-red-600" size={17} />
            <div>
              <h4 className="font-bold">Payment could not be completed</h4>
              <p className="mt-0.5 text-red-700">{checkoutError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearCheckoutStatus}
            className="text-[11px] font-semibold text-red-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Cancellation Notice Banner */}
      {isCancelScheduled && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20 flex items-start gap-3">
          <AlertCircle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={18} />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
              Subscription Scheduled for Cancellation
            </h4>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Your Paywatch Premium membership will cancel at the end of the billing period on{" "}
              <strong>
                {subscription?.nextBillingDate
                  ? new Date(subscription.nextBillingDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "the current period end"}
              </strong>
              . You maintain full access to unlimited tracked subscriptions until then.
            </p>
          </div>
        </div>
      )}

      {/* Plan Card */}
      <div className="pw-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Current Plan
            </span>
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                {isFreePlan ? "Paywatch Free" : "Paywatch Premium"}
              </h3>
              {isFreePlan ? (
                <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                  Standard Tier
                </span>
              ) : isCancelScheduled ? (
                <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                  Cancels at Period End
                </span>
              ) : (
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Active
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {isFreePlan
                ? "Track up to 4 recurring subscriptions, renewal notifications & basic insights."
                : "Unlimited subscriptions, real-time renewal radar, multi-account sync, and exportable receipts."}
            </p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {subscription?.currency === "INR" || !subscription?.currency ? "₹" : "$"}
              {subscription?.amount || 0}
              <span className="text-xs font-medium text-[var(--text-muted)]">
                /{subscription?.interval || "month"}
              </span>
            </div>
            {subscription?.nextBillingDate && (
              <p className="text-[11px] text-[var(--text-muted)] mt-1 flex items-center sm:justify-end gap-1">
                <Calendar size={12} />
                <span>
                  {isCancelScheduled ? "Access until " : "Renews "}
                  {new Date(subscription.nextBillingDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-500" />
              <span>{isFreePlan ? "Up to 4 Subscriptions" : "Unlimited Subscriptions"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-500" />
              <span>Renewal Alerts</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-500" />
              <span>Spend Insights</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isFreePlan ? (
              <button
                onClick={handleUpgradeToPremium}
                disabled={isUpgrading}
                className="pw-button-primary text-xs inline-flex items-center gap-1.5"
              >
                {isUpgrading ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Sparkles size={13} />
                )}
                <span>Upgrade to Premium (Unlimited)</span>
              </button>
            ) : !isCancelScheduled ? (
              <>
                {showCancelConfirm ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--text-muted)]">Confirm cancel?</span>
                    <button
                      onClick={handleCancelSubscription}
                      disabled={isCancelling}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition"
                    >
                      {isCancelling ? <Loader2 size={12} className="animate-spin" /> : "Yes, Cancel"}
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(false)}
                      disabled={isCancelling}
                      className="pw-button-secondary text-xs px-2.5 py-1.5"
                    >
                      Keep Plan
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    className="pw-button-secondary text-xs inline-flex items-center gap-1.5 hover:text-red-600"
                  >
                    <span>Cancel Subscription</span>
                  </button>
                )}
              </>
            ) : (
              <span className="text-xs text-[var(--text-muted)] italic">
                Scheduled to expire after current billing period
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="pw-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Paywatch Payment Method
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Card used for your Paywatch plan subscription renewal.
            </p>
          </div>
          <Link
            href="/payment-methods"
            className="pw-button-secondary text-xs inline-flex items-center gap-1.5"
          >
            <span>Change payment method</span>
          </Link>
        </div>

        {subscription?.paymentMethod ? (
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)] text-[var(--text-primary)] shadow-sm">
                <CreditCard size={18} strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  {subscription.paymentMethod.brand} •••• {subscription.paymentMethod.last4}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Expires {subscription.paymentMethod.expiry}
                </p>
              </div>
            </div>
            <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
              Default
            </span>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center">
            <p className="text-xs text-[var(--text-muted)]">
              No saved payment card for Paywatch membership.
            </p>
          </div>
        )}
      </div>

      {/* Billing History / Invoices */}
      <div className="pw-card p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Receipt size={16} strokeWidth={1.8} />
            <span>Billing Invoices</span>
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Download receipts and tax invoices for previous membership charges.
          </p>
        </div>

        {invoices.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {invoices.map((inv) => {
              const isDownloading = downloadingId === inv.id;
              return (
                <div key={inv.id} className="py-3.5 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        {inv.invoiceNumber}
                      </p>
                      <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {new Date(inv.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      ₹{inv.amount}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(inv)}
                      disabled={isDownloading}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {isDownloading ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Download size={13} />
                      )}
                      <span>Receipt</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="text-xs text-[var(--text-muted)]">
              You don&apos;t have any Paywatch invoices yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
