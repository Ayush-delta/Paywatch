"use client";

import React from "react";
import { Check, ArrowRight, Sparkles, Target, Compass } from "lucide-react";
import { PrimaryGoal } from "@/lib/types/onboarding";
import { getGoalEmphasis, getGoalLabel } from "@/store/useOnboardingStore";

interface CompleteStepProps {
  firstName: string;
  primaryGoal?: PrimaryGoal;
  addedSubscriptionsCount?: number;
  onOpenDashboard: () => void;
}

export default function CompleteStep({
  firstName,
  primaryGoal,
  addedSubscriptionsCount = 0,
  onOpenDashboard,
}: CompleteStepProps) {
  const goalLabel = getGoalLabel(primaryGoal);
  const emphasis = getGoalEmphasis(primaryGoal);

  return (
    <div className="text-center py-4">
      {/* Celebration Icon */}
      <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500 shadow-sm">
        <Sparkles size={32} />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl sm:leading-[1.12] [letter-spacing:-0.035em]">
        You&apos;re all set, {firstName || "there"}!
      </h1>

      <p className="mx-auto mt-3 max-w-md text-sm text-[var(--text-secondary)] sm:text-base leading-relaxed">
        Paywatch is ready to help you manage your recurring subscriptions with confidence.
      </p>

      {/* Capability Checklist Card */}
      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Paywatch is configured to:
        </p>

        <ul className="mt-3.5 space-y-2.5 text-xs text-[var(--text-secondary)]">
          <li className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/10 text-emerald-500 shrink-0">
              <Check size={12} strokeWidth={3} />
            </span>
            <span>Track your recurring subscriptions</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/10 text-emerald-500 shrink-0">
              <Check size={12} strokeWidth={3} />
            </span>
            <span>Stay ahead of upcoming renewals</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/10 text-emerald-500 shrink-0">
              <Check size={12} strokeWidth={3} />
            </span>
            <span>Understand your monthly spending</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/10 text-emerald-500 shrink-0">
              <Check size={12} strokeWidth={3} />
            </span>
            <span>Find potential opportunities to save</span>
          </li>
        </ul>

        {/* Dynamic Primary Goal Callout */}
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-[var(--primary)]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Your primary goal
            </span>
          </div>
          <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
            {goalLabel}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {emphasis.focusMetrics.slice(0, 3).map((metric, i) => (
              <span
                key={i}
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
              >
                {metric}
              </span>
            ))}
          </div>
        </div>

        {addedSubscriptionsCount > 0 && (
          <div className="mt-3 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            ✓ {addedSubscriptionsCount} subscriptions queued in your tracker
          </div>
        )}
      </div>

      {/* CTA Button */}
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onOpenDashboard}
          className="pw-button-primary min-h-[48px] w-full max-w-xs py-3.5 text-sm font-semibold tracking-wide shadow-sm"
        >
          <span>Open my dashboard</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
