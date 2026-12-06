"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

interface OnboardingShellProps {
  currentStepNumber?: number;
  totalSteps?: number;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  continueLoading?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
  showSkip?: boolean;
  children: React.ReactNode;
}

export default function OnboardingShell({
  currentStepNumber,
  totalSteps = 5,
  title,
  subtitle,
  onBack,
  showBack = false,
  onContinue,
  continueLabel = "Continue",
  continueDisabled = false,
  continueLoading = false,
  onSkip,
  skipLabel = "Skip for now",
  showSkip = false,
  children,
}: OnboardingShellProps) {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col justify-between">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] rounded-lg px-1.5 py-1"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary)] text-white font-bold text-sm shadow-sm">
              P
            </span>
            <span className="text-sm font-bold tracking-tight text-[var(--text-primary)] [letter-spacing:-0.02em]">
              PAYWATCH
            </span>
          </Link>

          {/* Progress Indicator */}
          {currentStepNumber !== undefined && (
            <div
              className="flex items-center gap-3 sm:gap-4"
              role="region"
              aria-label="Onboarding progress"
            >
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Step {currentStepNumber} of {totalSteps}
              </span>

              {/* Progress Dots */}
              <div
                className="flex items-center gap-1.5"
                role="progressbar"
                aria-valuenow={currentStepNumber}
                aria-valuemin={1}
                aria-valuemax={totalSteps}
              >
                {Array.from({ length: totalSteps }).map((_, index) => {
                  const stepIndex = index + 1;
                  const isCompleted = stepIndex < currentStepNumber;
                  const isCurrent = stepIndex === currentStepNumber;

                  return (
                    <span
                      key={stepIndex}
                      aria-current={isCurrent ? "step" : undefined}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isCurrent
                          ? "w-6 bg-[var(--primary)]"
                          : isCompleted
                          ? "w-2 bg-[var(--primary)]/70"
                          : "w-2 bg-[var(--border)]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-center px-4 py-8 sm:py-12 md:py-16">
        <div className="mx-auto w-full max-w-xl">
          {/* Header Texts */}
          {(title || subtitle) && (
            <div className="mb-8 text-center sm:mb-10">
              {title && (
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl md:text-4xl [letter-spacing:-0.03em] sm:leading-[1.12]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-[1.55] sm:text-base">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Question / Step Body */}
          <div className="relative">{children}</div>

          {/* Action Buttons */}
          {(onContinue || showBack || showSkip) && (
            <div className="mt-10 flex flex-col items-center gap-3 sm:mt-12">
              <div className="flex w-full flex-col-reverse items-center justify-between gap-3 sm:flex-row">
                {/* Back Button */}
                {showBack && onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] sm:w-auto"
                  >
                    <ArrowLeft size={14} />
                    <span>Back</span>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {/* Continue Button */}
                {onContinue && (
                  <button
                    type="button"
                    onClick={onContinue}
                    disabled={continueDisabled || continueLoading}
                    className="pw-button-primary min-h-[44px] w-full px-7 py-3 text-sm font-semibold tracking-wide disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {continueLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>{continueLabel}</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Skip Option */}
              {showSkip && onSkip && (
                <button
                  type="button"
                  onClick={onSkip}
                  className="mt-1 inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)] hover:underline focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded px-2"
                >
                  {skipLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer Branding / Guarantee */}
      <footer className="border-t border-[var(--border)]/60 py-4 text-center text-[11px] text-[var(--text-muted)]">
        Paywatch &bull; Personal Financial Command Center
      </footer>
    </div>
  );
}
