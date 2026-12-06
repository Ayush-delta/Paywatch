"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Crown,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Loader2,
  CalendarDays,
  ArrowLeftRight,
  Lightbulb,
  ScanSearch,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { FeatureKey, FEATURES_META } from "@/lib/types/entitlements";
import { useRazorpayCheckout } from "@/lib/hooks/useRazorpayCheckout";
import { settingsService } from "@/lib/services/settings.service";
import { useToast } from "@/components/settings/Toast";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureKey?: FeatureKey;
  onSuccess?: () => void;
}

export function UpgradeModal({
  isOpen,
  onClose,
  featureKey = "ADVANCED_INSIGHTS",
  onSuccess,
}: UpgradeModalProps) {
  const { showToast } = useToast();
  const { startCheckout, isProcessing, error, cancelMessage, clearStatus } =
    useRazorpayCheckout();
  const [priceFormatted, setPriceFormatted] = useState<string>("₹199 / month");
  const [loadingPrice, setLoadingPrice] = useState(true);

  const meta = FEATURES_META[featureKey] || FEATURES_META.ADVANCED_INSIGHTS;

  useEffect(() => {
    if (!isOpen) {
      clearStatus();
      return;
    }

    let mounted = true;
    settingsService
      .getBillingSubscription()
      .then((sub) => {
        if (!mounted) return;
        if (sub?.priceFormatted && sub.plan === "PREMIUM") {
          setPriceFormatted(sub.priceFormatted);
        } else {
          setPriceFormatted("₹199 / month");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingPrice(false);
      });

    return () => {
      mounted = false;
    };
  }, [isOpen, clearStatus]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const handleUpgrade = () => {
    startCheckout({
      planSlug: "premium-tier",
      onSuccess: (msg) => {
        showToast(
          msg || "Welcome to Paywatch Premium! All features unlocked.",
          "success"
        );
        onSuccess?.();
        onClose();
      },
      onCancel: (msg) => {
        showToast(msg, "info");
      },
      onError: (errMsg) => {
        showToast(errMsg, "error");
      },
    });
  };

  const getFeatureIcon = () => {
    switch (featureKey) {
      case "UPCOMING_CALENDAR":
        return <CalendarDays size={22} className="text-[#2563EB]" />;
      case "TRANSACTION_HISTORY":
        return <ArrowLeftRight size={22} className="text-[#2563EB]" />;
      case "ADVANCED_INSIGHTS":
        return <Lightbulb size={22} className="text-[#2563EB]" />;
      case "RECURRING_DETECTION":
        return <ScanSearch size={22} className="text-[#2563EB]" />;
      default:
        return <Crown size={22} className="text-[#2563EB]" />;
    }
  };

  return (
    <div
      onClick={() => !isProcessing && onClose()}
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl border border-[#e6e9ef] bg-white p-6 text-left text-slate-900 shadow-2xl transition-all"
      >
        {/* Close Button */}
        <button
          type="button"
          disabled={isProcessing}
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
        >
          <X size={18} />
        </button>

        {/* Feature Header Badge */}
        <div className="flex items-center gap-3.5 pr-8">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50">
            {getFeatureIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                Paywatch Premium
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Cancel anytime
              </span>
            </div>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
              Unlock {meta.name}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          {meta.description}
        </p>

        {/* Payment Cancelled Notice */}
        {cancelMessage && !error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Payment cancelled</p>
              <p className="mt-0.5 text-[11px] text-amber-800">{cancelMessage}</p>
            </div>
          </div>
        )}

        {/* Payment Failure Notice */}
        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <XCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Payment could not be completed</p>
              <p className="mt-0.5 text-[11px] text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Feature Benefits List */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#e6e9ef] bg-[#f8f9fb] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            What you get with Premium
          </p>
          {meta.benefits.map((b, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 text-xs text-slate-700"
            >
              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <span>{b}</span>
            </div>
          ))}
          <div className="flex items-start gap-2.5 border-t border-[#e6e9ef] pt-2.5 text-xs text-slate-800">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-[#2563EB]" />
            <span className="font-semibold text-[#2563EB]">
              Plus unlimited subscription tracking (no 4-item cap)
            </span>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#e6e9ef] pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Price
            </p>
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              {loadingPrice ? "₹199 / month" : priceFormatted}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isProcessing}
              onClick={onClose}
              className="pw-button-secondary px-4 py-2.5 text-xs"
            >
              Maybe later
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleUpgrade}
              className="pw-button-primary px-5 py-2.5 text-xs shadow-sm"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Crown size={14} />
                  <span>{error || cancelMessage ? "Try again" : "Upgrade now"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={13} className="text-emerald-600" />
          <span>Secured by Razorpay · 256-bit SSL encrypted checkout</span>
        </div>
      </div>
    </div>
  );
}
