import React from "react";
import { Calendar, Bell, CheckCircle2 } from "lucide-react";

const SUBSCRIPTIONS = [
  {
    name: "Netflix",
    category: "Entertainment",
    cost: "₹649 / month",
    renewal: "Renews in 4 days",
    status: "Upcoming",
    statusColor: "text-[var(--primary)] bg-blue-500/10",
  },
  {
    name: "Spotify",
    category: "Entertainment",
    cost: "₹119 / month",
    renewal: "Renews in 9 days",
    status: "Active",
    statusColor: "text-[var(--success)] bg-emerald-500/10",
  },
  {
    name: "Adobe Creative Cloud",
    category: "Software",
    cost: "₹1,675 / month",
    renewal: "Renews in 15 days",
    status: "Active",
    statusColor: "text-[var(--success)] bg-emerald-500/10",
  },
  {
    name: "Notion",
    category: "Productivity",
    cost: "₹800 / month",
    renewal: "Renews in 21 days",
    status: "Active",
    statusColor: "text-[var(--success)] bg-emerald-500/10",
  },
];

export default function SubscriptionSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Never lose track of another subscription.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          See every active recurring service, its renewal timeline, and the billing amount before
          charges land on your bank statement.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-3">
        {SUBSCRIPTIONS.map((item, idx) => (
          <div
            key={idx}
            className="pw-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-all hover:border-[var(--primary)]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-sm font-bold text-[var(--text-primary)]">
                {item.name[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{item.category}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <div className="text-left sm:text-right">
                <p className="text-sm font-bold text-[var(--text-primary)]">{item.cost}</p>
                <div className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <Calendar size={12} className="text-[var(--text-muted)]" />
                  <span>{item.renewal}</span>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.statusColor}`}
              >
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
