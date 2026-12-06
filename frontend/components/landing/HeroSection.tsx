"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Calendar, TrendingUp, PiggyBank, Sparkles, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

const ThreeCardVisual = dynamic(() => import("./ThreeCardVisual"), {
  ssr: false,
  loading: () => (
    <div className="h-[220px] w-full animate-pulse rounded-xl bg-[var(--surface-secondary)] sm:h-[250px]" />
  ),
});

export default function HeroSection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <section className="relative mx-auto max-w-6xl px-5 pt-16 pb-20 text-center md:pt-24 md:pb-28">
      {/* Eyebrow */}
      <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold text-[var(--primary)] shadow-sm">
        <Sparkles size={13} />
        <span>PERSONAL FINANCE, SIMPLIFIED</span>
      </div>

      {/* Main Headline */}
      <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl md:text-6xl lg:text-[68px] lg:leading-[1.08] [letter-spacing:-0.035em]">
        Know where your <br className="hidden sm:inline" />
        recurring money goes.
      </h1>

      {/* Supporting Line & Paragraph */}
      <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-[var(--text-primary)] md:text-xl">
        Track subscriptions. Understand your spending. Keep more of your money.
      </p>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base md:leading-[1.6]">
        Paywatch helps you track subscriptions, monitor upcoming renewals, understand recurring
        spending, and spot opportunities to save.
      </p>

      {/* CTA Buttons */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {isAuthenticated ? (
          <Link
            href="/dashboard"
            className="pw-button-primary px-7 py-3.5 text-sm"
          >
            <span>Open dashboard</span>
            <ArrowRight size={15} />
          </Link>
        ) : (
          <>
            <Link
              href="/register"
              className="pw-button-primary px-7 py-3.5 text-sm"
            >
              <span>Start tracking for free</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/login"
              className="pw-button-secondary px-6 py-3.5 text-sm"
            >
              <span>Sign in</span>
            </Link>
          </>
        )}
      </div>

      {/* REALISTIC FINTECH DASHBOARD PREVIEW */}
      <div className="relative mx-auto mt-16 max-w-5xl text-left">
        {/* Subtle glow behind preview */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/2 h-[260px] w-[500px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[90px]"
        />

        <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg md:p-7">
          {/* Top Window Bar */}
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Paywatch Overview Preview
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-[var(--success)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                Live Demo Data
              </span>
            </div>
          </div>

          {/* 4 Metric KPIs */}
          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--text-muted)]">Recurring spending</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                ₹2,443
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">per month</p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--text-muted)]">Active subscriptions</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                8
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">all tracked</p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--text-muted)]">Upcoming payments</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--primary)]">
                3
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">in next 7 days</p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--text-muted)]">Potential savings</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--success)]">
                ₹4,200
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">estimated / year</p>
            </div>
          </div>

          {/* Dashboard Body: Subscriptions List + 3D Card Preview */}
          <div className="mt-6 grid gap-6 lg:grid-cols-12 items-center">
            {/* Subscriptions List Snapshot */}
            <div className="space-y-2.5 lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Upcoming renewals
              </p>

              {[
                {
                  name: "Netflix",
                  category: "Entertainment",
                  cost: "₹649",
                  renewal: "Renews in 4 days",
                  icon: "N",
                },
                {
                  name: "Spotify",
                  category: "Entertainment",
                  cost: "₹119",
                  renewal: "Renews in 9 days",
                  icon: "S",
                },
                {
                  name: "Adobe Creative Cloud",
                  category: "Software",
                  cost: "₹1,675",
                  renewal: "Renews in 15 days",
                  icon: "A",
                },
              ].map((sub, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 transition-colors hover:bg-[var(--surface-secondary)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-secondary)] font-bold text-sm text-[var(--text-primary)]">
                      {sub.icon}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">{sub.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{sub.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[var(--text-primary)]">{sub.cost} / mo</p>
                    <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                      {sub.renewal}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* 3D Virtual Card Visual */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 lg:col-span-5">
              <p className="px-2 pt-1 text-xs font-semibold text-[var(--text-muted)]">
                Interactive Payment Tracker
              </p>
              <ThreeCardVisual />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
