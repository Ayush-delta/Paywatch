"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function FinalCtaSection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <section className="mx-auto max-w-5xl px-5 py-20 md:py-28 text-center">
      <div className="pw-card relative overflow-hidden p-8 md:p-14">
        {/* Subtle background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"
        />

        <div className="relative z-10">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl sm:leading-[1.12] [letter-spacing:-0.035em]">
            Ready to understand your recurring spending?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-[1.6] text-[var(--text-secondary)] md:text-base">
            Start tracking your subscriptions with Paywatch.
          </p>

          <div className="mt-8 flex justify-center">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="pw-button-primary px-8 py-3.5 text-sm"
              >
                <span>Open dashboard</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <Link
                href="/register"
                className="pw-button-primary px-8 py-3.5 text-sm"
              >
                <span>Start tracking for free</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>

          <p className="mt-4 text-xs font-medium text-[var(--text-muted)]">
            No complicated setup. Free to start.
          </p>
        </div>
      </div>
    </section>
  );
}
