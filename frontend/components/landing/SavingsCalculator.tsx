"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, ArrowRight, Info } from "lucide-react";

export default function SavingsCalculator() {
  const [subCount, setSubCount] = useState<number>(8);
  const [avgCost, setAvgCost] = useState<number>(350);
  const [savingsRate, setSavingsRate] = useState<number>(15);

  const totalMonthlySpend = subCount * avgCost;
  const estimatedMonthlySavings = Math.round(totalMonthlySpend * (savingsRate / 100));
  const estimatedYearlySavings = estimatedMonthlySavings * 12;

  return (
    <section id="how-it-works" className="mx-auto max-w-5xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          What could you save?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          Adjust the inputs below to estimate how much you could retain by reviewing unused seats,
          unwanted tiers, and forgotten trials.
        </p>
      </div>

      <div className="pw-card mx-auto mt-12 p-6 md:p-10">
        <div className="grid gap-10 md:grid-cols-12 items-center">
          {/* Controls */}
          <div className="space-y-6 md:col-span-7">
            {/* Input 1: Subscription Count */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                <span>Number of subscriptions</span>
                <span className="text-sm font-bold text-[var(--primary)]">{subCount} active</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                step={1}
                value={subCount}
                onChange={(e) => setSubCount(Number(e.target.value))}
                className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--surface-secondary)] accent-[var(--primary)]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>2</span>
                <span>10</span>
                <span>20</span>
              </div>
            </div>

            {/* Input 2: Average Monthly Cost */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                <span>Average cost per subscription</span>
                <span className="text-sm font-bold text-[var(--primary)]">₹{avgCost} / mo</span>
              </div>
              <input
                type="range"
                min={100}
                max={2000}
                step={50}
                value={avgCost}
                onChange={(e) => setAvgCost(Number(e.target.value))}
                className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--surface-secondary)] accent-[var(--primary)]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>₹100</span>
                <span>₹1,000</span>
                <span>₹2,000</span>
              </div>
            </div>

            {/* Input 3: Potential Savings Percentage */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                <span>Estimated unutilized / duplicate rate</span>
                <span className="text-sm font-bold text-[var(--primary)]">{savingsRate}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                step={5}
                value={savingsRate}
                onChange={(e) => setSavingsRate(Number(e.target.value))}
                className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--surface-secondary)] accent-[var(--primary)]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>5% (Conservative)</span>
                <span>20% (Typical)</span>
                <span>40% (High)</span>
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-6 md:col-span-5 text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Estimated potential savings
            </p>

            <div className="mt-4">
              <p className="text-xs text-[var(--text-muted)]">Monthly potential savings</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--text-primary)] [letter-spacing:-0.03em]">
                ₹{estimatedMonthlySavings.toLocaleString()}
              </p>
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <p className="text-xs text-[var(--text-muted)]">Yearly potential savings</p>
              <p className="mt-1 text-2xl font-bold text-[var(--success)]">
                ₹{estimatedYearlySavings.toLocaleString()}
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
              <Info size={14} className="shrink-0 mt-0.5" />
              <span>
                Estimated potential savings based on your inputs. Paywatch does not guarantee specific
                dollar amounts.
              </span>
            </div>

            <Link
              href="/register"
              className="pw-button-primary mt-6 w-full text-center"
            >
              <span>Start tracking free</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
