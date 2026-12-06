"use client";

import React from "react";
import {
  Check,
  CheckCircle2,
  Plus,
  X,
  Sparkles,
  HelpCircle,
  PlusCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { SubscriptionCandidate } from "@/lib/types/onboarding";

interface DiscoveryStepProps {
  candidates: SubscriptionCandidate[];
  onToggleCandidate: (id: string) => void;
  onIgnoreCandidate: (id: string) => void;
  onAddAll: () => void;
  onContinue: () => void;
  onAddManual: () => void;
  onRetry: () => void;
  state?: "success" | "empty" | "failed";
}

export default function DiscoveryStep({
  candidates,
  onToggleCandidate,
  onIgnoreCandidate,
  onAddAll,
  onContinue,
  onAddManual,
  onRetry,
  state = "success",
}: DiscoveryStepProps) {
  // Empty State
  if (state === "empty" || candidates.length === 0) {
    return (
      <div className="text-center py-6">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--text-muted)]">
          <HelpCircle size={28} />
        </div>
        <h3 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          We couldn&apos;t find any recurring payments yet
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          Some accounts take time to sync, or you may pay for subscriptions via another method. You can easily add them manually.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onAddManual}
            className="pw-button-primary min-h-[44px] px-6 text-xs font-semibold"
          >
            <PlusCircle size={14} />
            <span>Add subscription manually</span>
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="pw-button-secondary min-h-[44px] px-6 text-xs font-semibold"
          >
            <span>Continue to dashboard</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // Failed State
  if (state === "failed") {
    return (
      <div className="text-center py-6">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/10 text-red-500">
          <X size={28} />
        </div>
        <h3 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          We couldn&apos;t finish analyzing your transactions
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          Your connection timed out while inspecting transaction records. You can retry or continue manually.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetry}
            className="pw-button-primary min-h-[44px] px-6 text-xs font-semibold"
          >
            <RefreshCw size={14} />
            <span>Try again</span>
          </button>
          <button
            type="button"
            onClick={onAddManual}
            className="pw-button-secondary min-h-[44px] px-6 text-xs font-semibold"
          >
            <span>Continue manually</span>
          </button>
        </div>
      </div>
    );
  }

  const activeCandidates = candidates.filter((c) => c.status !== "ignored");
  const addedCount = candidates.filter((c) => c.status === "added").length;

  return (
    <div className="space-y-5">
      {/* Header Info */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/10 text-emerald-500">
            <Sparkles size={14} />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Discovered {activeCandidates.length} potential subscriptions
          </span>
        </div>

        {/* Bulk Action */}
        <button
          type="button"
          onClick={onAddAll}
          className="text-xs font-bold text-[var(--primary)] transition hover:underline"
        >
          Add all ({activeCandidates.length})
        </button>
      </div>

      {/* Candidates List */}
      <div className="space-y-2.5">
        {activeCandidates.map((sub) => {
          const isAdded = sub.status === "added";

          return (
            <div
              key={sub.id}
              className={`flex items-center justify-between rounded-2xl border p-3.5 transition-all ${
                isAdded
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--text-muted)]/40"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-secondary)] font-bold text-sm text-[var(--text-primary)]">
                  {sub.icon || sub.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {sub.name}
                    </p>
                    {sub.confidencePercent && (
                      <span className="hidden rounded-full bg-[var(--surface-secondary)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] sm:inline-block">
                        {sub.confidencePercent}% recurring
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {sub.category} &bull; ₹{(sub.cost ?? 0).toLocaleString("en-IN")} /{" "}
                    {sub.billingCycle || "monthly"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleCandidate(sub.id)}
                  aria-label={isAdded ? `Remove ${sub.name}` : `Add ${sub.name}`}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isAdded
                      ? "bg-emerald-500 text-white hover:bg-emerald-600"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check size={13} strokeWidth={3} />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus size={13} />
                      <span>Add</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onIgnoreCandidate(sub.id)}
                  title="Ignore (not a subscription)"
                  aria-label={`Ignore ${sub.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Footer Bar */}
      <div className="pt-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>
          <strong>{addedCount}</strong> of {activeCandidates.length} added to your tracker
        </span>
        <button
          type="button"
          onClick={onContinue}
          className="font-semibold text-[var(--text-primary)] hover:underline"
        >
          Review later &rarr;
        </button>
      </div>
    </div>
  );
}
