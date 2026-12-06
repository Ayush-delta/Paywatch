"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Lock,
  PlusCircle,
  Clock,
  Building2,
  CheckCircle2,
  Loader2,
  Circle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  FinancialConnectionStatus,
  SubscriptionCandidate,
} from "@/lib/types/onboarding";
import { financialConnectionService } from "@/lib/services/finance.service";
import { analytics } from "@/lib/analytics";

export type ConnectStepState = "intro" | "loading" | "failed";

interface ConnectStepProps {
  onSuccess: (
    candidates: SubscriptionCandidate[],
    providerName?: string
  ) => void;
  onManual: () => void;
  onSkip: () => void;
  onStateChange?: (state: ConnectStepState) => void;
}

const STAGES = [
  { id: "connected", label: "Account connected" },
  { id: "importing", label: "Importing transactions" },
  { id: "processing", label: "Finding recurring payments" },
  { id: "organizing", label: "Organizing subscriptions" },
];

export default function ConnectStep({
  onSuccess,
  onManual,
  onSkip,
  onStateChange,
}: ConnectStepProps) {
  const [viewState, setViewState] = useState<ConnectStepState>("intro");
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const updateState = (next: ConnectStepState) => {
    setViewState(next);
    onStateChange?.(next);
  };

  const startConnection = async () => {
    updateState("loading");
    setActiveStageIndex(0);
    setErrorMessage(undefined);
    analytics.track("connection_started");

    // Smooth visual progression through stages
    const timer1 = setTimeout(() => setActiveStageIndex(1), 1000);
    const timer2 = setTimeout(() => setActiveStageIndex(2), 2200);
    const timer3 = setTimeout(() => setActiveStageIndex(3), 3400);

    try {
      const result = await financialConnectionService.startConnection();

      // Wait for animation to finish nicely
      setTimeout(() => {
        if (result.success) {
          onSuccess(result.candidates || [], result.providerName);
        } else {
          setErrorMessage(result.errorMessage);
          updateState("failed");
        }
      }, 4000);
    } catch (err: any) {
      setTimeout(() => {
        setErrorMessage(
          err.message ||
            "Direct financial connection is not yet configured for this environment. You can add subscriptions manually."
        );
        updateState("failed");
      }, 3500);
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  };

  // ---------------------------------------------------------------------------
  // 1. LOADING STATE
  // ---------------------------------------------------------------------------
  if (viewState === "loading") {
    return (
      <div className="text-center py-4">
        {/* Central Spinner Visual */}
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
          <Loader2 size={32} className="animate-spin" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl [letter-spacing:-0.03em] sm:leading-[1.12]">
          Setting up Paywatch
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-[1.5]">
          We&apos;re looking for recurring payments in your account.
        </p>

        {/* Progressive Checklist */}
        <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-sm">
          <div className="space-y-4">
            {STAGES.map((stage, idx) => {
              const isCompleted = activeStageIndex > idx;
              const isCurrent = activeStageIndex === idx;

              return (
                <div key={stage.id} className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2
                      size={18}
                      className="text-emerald-500 shrink-0"
                    />
                  ) : isCurrent ? (
                    <Loader2
                      size={18}
                      className="text-[var(--primary)] animate-spin shrink-0"
                    />
                  ) : (
                    <Circle
                      size={18}
                      className="text-[var(--text-muted)]/40 shrink-0"
                    />
                  )}
                  <span
                    className={`text-xs font-semibold ${
                      isCompleted
                        ? "text-[var(--text-primary)]"
                        : isCurrent
                        ? "text-[var(--primary)] font-bold"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-xs text-[var(--text-muted)]">
          Please wait, this will only take a moment...
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. FAILED STATE
  // ---------------------------------------------------------------------------
  if (viewState === "failed") {
    return (
      <div className="text-center py-4">
        {/* Warning Icon */}
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-500">
          <AlertTriangle size={28} />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl [letter-spacing:-0.03em] sm:leading-[1.12]">
          We couldn&apos;t connect your account
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-secondary)] leading-[1.5]">
          Your Paywatch setup is still safe. No data was lost.
        </p>

        {/* User-friendly message */}
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
          {errorMessage ||
            "Direct financial connection could not be established right now. You can try again or proceed by adding subscriptions manually."}
        </div>

        {/* Action Buttons */}
        <div className="mx-auto mt-8 flex max-w-xs flex-col gap-3">
          <button
            type="button"
            onClick={startConnection}
            className="pw-button-primary min-h-[46px] w-full text-xs font-semibold"
          >
            <RefreshCw size={14} />
            <span>Try again</span>
          </button>

          <button
            type="button"
            onClick={onManual}
            className="pw-button-secondary min-h-[46px] w-full text-xs font-semibold"
          >
            <PlusCircle size={14} />
            <span>Add subscriptions manually</span>
          </button>

          <button
            type="button"
            onClick={() => updateState("intro")}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded py-1 px-2"
          >
            <ArrowLeft size={13} />
            <span>Back to connection options</span>
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="mt-1 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)] hover:underline focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded py-1 px-2"
          >
            Skip for now
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. INTRO / DEFAULT STATE
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Educational Banner: Clarifying financial sync vs Paywatch billing */}
      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
        <span className="font-bold text-[var(--primary)]">How this works: </span>
        This connects your account in <strong className="text-[var(--text-primary)]">read-only mode</strong> to scan past transactions for recurring bills. This is completely separate from Paywatch billing.
      </div>

      {/* Main Connection Highlight Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
          <Building2 size={28} />
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl [letter-spacing:-0.025em]">
          Secure Financial Connection
        </h3>

        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
          Paywatch connects with authorized banking data networks to detect recurring debits and calculate potential savings automatically.
        </p>

        {/* Feature Pills */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-left">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Read-only</span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Cannot move money or initiate transfers
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Lock size={14} className="text-[var(--primary)]" />
              <span>256-bit encryption</span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Bank-grade security protocols
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Clock size={14} className="text-amber-500" />
              <span>You control access</span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Disconnect or unlink anytime in Settings
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-6">
          <button
            type="button"
            onClick={startConnection}
            className="pw-button-primary min-h-[48px] w-full py-3.5 text-sm font-semibold tracking-wide"
          >
            <span>Connect an account</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Alternative Options */}
      <div className="flex flex-col items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onManual}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] transition hover:text-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded py-1 px-2"
        >
          <PlusCircle size={14} />
          <span>Add subscriptions manually instead</span>
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)] hover:underline focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded py-1 px-2"
        >
          I&apos;ll do this later
        </button>
      </div>

      {/* Privacy Guarantee Note */}
      <div className="rounded-xl border border-[var(--border)]/70 bg-[var(--surface-secondary)]/50 p-3.5 text-center">
        <p className="text-[11px] text-[var(--text-muted)] flex items-center justify-center gap-1.5">
          <Lock size={12} className="text-emerald-500 shrink-0" />
          <span>
            🔒 <strong>Strict Privacy Standard:</strong> Your banking login credentials are never collected or stored by Paywatch. Connections use regulated secure OAuth gateways.
          </span>
        </p>
      </div>
    </div>
  );
}
