"use client";

import React from "react";
import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";

interface WelcomeStepProps {
  firstName: string;
  onStart: () => void;
  onDismiss: () => void;
}

export default function WelcomeStep({
  firstName,
  onStart,
  onDismiss,
}: WelcomeStepProps) {
  return (
    <div className="text-center">
      {/* Eyebrow badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary)] shadow-sm">
        <Sparkles size={13} />
        <span>PERSONAL COMMAND CENTER SETUP</span>
      </div>

      {/* Main welcome headline */}
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl sm:leading-[1.1] [letter-spacing:-0.035em]">
        Welcome, {firstName || "there"} 👋
      </h1>

      <p className="mx-auto mt-4 max-w-md text-base font-medium leading-relaxed text-[var(--text-primary)] sm:text-lg">
        Let&apos;s personalize Paywatch around the way you manage money.
      </p>

      <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
        This will only take a couple of minutes.
      </p>

      {/* Highlights Card */}
      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-sm">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-[var(--primary)]">
            <ShieldCheck size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              Tailored to your habits
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              We will set up smart alerts, spending breakdowns, and renewal schedules that match your goals.
            </p>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3">
        <button
          type="button"
          onClick={onStart}
          className="pw-button-primary min-h-[48px] w-full max-w-xs px-8 py-3.5 text-sm font-semibold tracking-wide shadow-sm"
        >
          <span>Let&apos;s do it</span>
          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)] hover:underline focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded px-3 py-1.5"
        >
          I&apos;ll do this later
        </button>
      </div>
    </div>
  );
}
