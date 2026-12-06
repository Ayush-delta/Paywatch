"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  Crown,
  Lock,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  CalendarDays,
  ArrowLeftRight,
  Lightbulb,
  ScanSearch,
  Loader2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { FeatureKey, FEATURES_META } from "@/lib/types/entitlements";
import { useEntitlementStore } from "@/store/useEntitlementStore";
import { useRazorpayCheckout } from "@/lib/hooks/useRazorpayCheckout";
import { useToast } from "@/components/settings/Toast";

interface PremiumFeatureGuardProps {
  featureKey: FeatureKey;
  children: React.ReactNode;
}

export function PremiumFeatureGuard({
  featureKey,
  children,
}: PremiumFeatureGuardProps) {
  const { entitlements, isLoading, fetchEntitlements, hasFeature } =
    useEntitlementStore();
  const { startCheckout, isProcessing, error, cancelMessage } =
    useRazorpayCheckout();
  const { showToast } = useToast();

  useEffect(() => {
    if (!entitlements) {
      fetchEntitlements();
    }
  }, [entitlements, fetchEntitlements]);

  // Loading state: prevent flashing any restricted content
  if (isLoading || !entitlements) {
    return (
      <div className="pw-card flex min-h-[450px] flex-col items-center justify-center space-y-4 border-dashed p-8 text-center">
        <Loader2 size={32} className="animate-spin text-[#2563EB]" />
        <p className="text-xs font-semibold text-slate-500">
          Checking account entitlements...
        </p>
      </div>
    );
  }

  // If user has the feature, render children directly
  if (hasFeature(featureKey)) {
    return <>{children}</>;
  }

  // Otherwise, render the dedicated Upgrade Required screen matching the dashboard UI
  const meta = FEATURES_META[featureKey] || FEATURES_META.ADVANCED_INSIGHTS;

  const getFeatureIcon = () => {
    switch (featureKey) {
      case "UPCOMING_CALENDAR":
        return <CalendarDays size={30} className="text-[#2563EB]" />;
      case "TRANSACTION_HISTORY":
        return <ArrowLeftRight size={30} className="text-[#2563EB]" />;
      case "ADVANCED_INSIGHTS":
        return <Lightbulb size={30} className="text-[#2563EB]" />;
      case "RECURRING_DETECTION":
        return <ScanSearch size={30} className="text-[#2563EB]" />;
      default:
        return <Crown size={30} className="text-[#2563EB]" />;
    }
  };

  const handleUpgrade = () => {
    startCheckout({
      planSlug: "premium-tier",
      onSuccess: (msg) => {
        showToast(msg || "Premium activated! Enjoy full access.", "success");
      },
      onCancel: (msg) => {
        showToast(msg, "info");
      },
      onError: (err) => {
        showToast(err, "error");
      },
    });
  };

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="pw-card overflow-hidden p-8 text-center">
        {/* Top Badge */}
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            <Lock size={12} />
            <span>Paywatch Premium Feature</span>
          </span>
        </div>

        {/* Center Icon */}
        <div className="mx-auto mt-6 grid h-16 w-16 place-items-center rounded-2xl border border-blue-100 bg-blue-50">
          {getFeatureIcon()}
        </div>

        {/* Title & Tagline */}
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
          {meta.name}
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#2563EB]">
          {meta.tagline}
        </p>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-slate-600">
          {meta.description}
        </p>

        {/* Cancel / Failure Feedback Banner */}
        {cancelMessage && !error && (
          <div className="mx-auto mt-5 flex max-w-md items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left text-xs text-amber-900">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Payment cancelled</p>
              <p className="mt-0.5 text-[11px] text-amber-800">{cancelMessage}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mx-auto mt-5 flex max-w-md items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-left text-xs text-red-900">
            <XCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Payment could not be completed</p>
              <p className="mt-0.5 text-[11px] text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Benefits Card */}
        <div className="mx-auto mt-6 max-w-md space-y-2.5 rounded-2xl border border-[#e6e9ef] bg-[#f8f9fb] p-4 text-left">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Included with your upgrade:
          </p>
          {meta.benefits.map((b, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
              <span>{b}</span>
            </div>
          ))}
          <div className="flex items-start gap-2.5 border-t border-[#e6e9ef] pt-2.5 text-xs font-semibold text-[#2563EB]">
            <Sparkles size={15} className="mt-0.5 shrink-0" />
            <span>Unlimited recurring subscriptions (no 4-item quota)</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="pw-button-secondary w-full px-6 py-2.5 text-xs sm:w-auto"
          >
            Back to Overview
          </Link>
          <button
            onClick={handleUpgrade}
            disabled={isProcessing}
            className="pw-button-primary w-full px-7 py-2.5 text-xs sm:w-auto"
          >
            {isProcessing ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Opening Checkout...</span>
              </>
            ) : (
              <>
                <Crown size={15} />
                <span>
                  {error || cancelMessage
                    ? "Retry Upgrade (₹199 / month)"
                    : "Upgrade for ₹199 / month"}
                </span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>

        {/* Security disclaimer */}
        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={13} className="text-emerald-600" />
          <span>Secured by Razorpay · Cancel anytime with 1-click</span>
        </div>
      </div>
    </div>
  );
}
