import React from "react";
import { PieChart, TrendingUp, DollarSign } from "lucide-react";

const CATEGORIES = [
  { name: "Software", amount: "₹1,675", percent: 52, color: "bg-blue-600 dark:bg-blue-500" },
  { name: "Productivity", amount: "₹800", percent: 25, color: "bg-indigo-600 dark:bg-indigo-500" },
  { name: "Entertainment", amount: "₹768", percent: 23, color: "bg-emerald-600 dark:bg-emerald-500" },
];

export default function SpendingSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          See where your recurring money goes.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          Understand how much recurring commitments take from your monthly and annual budget by
          category.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl">
        <div className="pw-card p-6 md:p-8">
          {/* Top Spend Totals */}
          <div className="grid grid-cols-2 gap-4 border-b border-[var(--border)] pb-6">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Monthly recurring spending
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                ₹2,443
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Projected yearly spending
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                ₹29,316
              </p>
            </div>
          </div>

          {/* Clean Segmented Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Category breakdown</span>
              <span>100% recurring total</span>
            </div>

            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[var(--surface-secondary)]">
              {CATEGORIES.map((cat, i) => (
                <div
                  key={i}
                  style={{ width: `${cat.percent}%` }}
                  className={`h-full ${cat.color}`}
                  title={`${cat.name}: ${cat.percent}%`}
                />
              ))}
            </div>
          </div>

          {/* Clean Category Legend & Amounts */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {CATEGORIES.map((cat, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {cat.name}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[var(--text-primary)]">{cat.amount}</p>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  {cat.percent}% of monthly budget
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
