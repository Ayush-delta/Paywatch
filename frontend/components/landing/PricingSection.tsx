"use client";

import React from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

export default function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-5xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Simple, transparent plans.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          Start for free to organize your recurring bills, with optional advanced insights.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
        {/* Tier 1: Free */}
        <div className="pw-card flex flex-col justify-between p-6 sm:p-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Free
            </span>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-[var(--text-primary)]">₹0</span>
              <span className="text-xs text-[var(--text-muted)]">/ forever</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Everything you need to track subscriptions and stay ahead of renewals.
            </p>

            <div className="mt-6 space-y-2.5 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-secondary)]">
              {[
                "Track unlimited subscriptions",
                "Upcoming renewal calendar & alerts",
                "Monthly and yearly spending overview",
                "Category breakdown charts",
                "Manual and automated tracking",
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check size={14} className="text-[var(--primary)] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/register"
              className="pw-button-primary w-full text-center"
            >
              <span>Get started for free</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Tier 2: Premium (Recurring Subscription) */}
        <div className="pw-card relative flex flex-col justify-between p-6 sm:p-8 border-indigo-200 dark:border-indigo-900 shadow-md">
          <div className="absolute top-4 right-4 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3657d6]">
            Most Popular
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Premium
            </span>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-[var(--text-primary)]">₹199</span>
              <span className="text-xs text-[var(--text-muted)]">/ month</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Unlimited recurring subscriptions, 60-day renewal radar, and stealth price hike alerts.
            </p>

            <div className="mt-6 space-y-2.5 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-secondary)]">
              {[
                "Unlimited subscriptions (no 4-item cap)",
                "Full 60-day renewal radar calendar",
                "Automated recurring payment detection",
                "Duplicate category & price hike radar",
                "Searchable transaction audit timeline",
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check size={14} className="text-[#3657d6] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/settings/billing"
              className="pw-button pw-button-primary w-full text-center flex items-center justify-center gap-2"
            >
              <span>Get Paywatch Premium</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
