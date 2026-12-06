import React from "react";
import { CheckCircle2, Calendar, TrendingUp, AlertTriangle } from "lucide-react";

const FEATURES = [
  {
    icon: CheckCircle2,
    title: "Track subscriptions",
    description: "Keep every recurring payment organized in one clean dashboard.",
  },
  {
    icon: Calendar,
    title: "See upcoming payments",
    description: "Know what's renewing next so you're never caught off guard.",
  },
  {
    icon: TrendingUp,
    title: "Understand your spending",
    description: "See your total monthly and projected annual recurring costs clearly.",
  },
  {
    icon: AlertTriangle,
    title: "Spot opportunities",
    description: "Identify price increases, forgotten trials, and potential subscription savings.",
  },
];

export default function ProductShowcase() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Everything recurring. In one place.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          A dedicated workspace built specifically for managing subscriptions and recurring bills.
        </p>
      </div>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Product Mockup View */}
        <div className="lg:col-span-7">
          <div className="pw-card overflow-hidden p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Subscription Overview</p>
                <p className="text-base font-bold text-[var(--text-primary)]">Monthly Budget & Renewals</p>
              </div>
              <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-[var(--primary)]">
                Active View
              </span>
            </div>

            {/* Mockup Spend Chart Bar */}
            <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-[var(--text-muted)]">Monthly Spend Cap</span>
                <span className="font-bold text-[var(--text-primary)]">₹2,443 of ₹3,000</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
                <div className="h-full w-[81%] rounded-full bg-[var(--primary)]" />
              </div>
              <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                You are currently ₹557 under your planned monthly threshold.
              </p>
            </div>

            {/* Active Service Pills */}
            <div className="mt-6 space-y-2.5">
              {[
                { name: "Netflix Premium", type: "Monthly", cost: "₹649", date: "Due Oct 2" },
                { name: "Spotify Family", type: "Monthly", cost: "₹119", date: "Due Oct 7" },
                { name: "Amazon Prime", type: "Yearly (₹1,499)", cost: "₹125/mo", date: "Due Nov 15" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--surface-secondary)] font-bold text-[var(--text-primary)]">
                      {item.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{item.name}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{item.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[var(--text-primary)]">{item.cost}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Feature Explanations */}
        <div className="space-y-6 lg:col-span-5">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--primary)]">
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
