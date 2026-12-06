import React from "react";
import { CheckCircle2, ShieldCheck, Bell, BarChart3 } from "lucide-react";

const CAPABILITIES = [
  { icon: CheckCircle2, label: "Subscription tracking" },
  { icon: ShieldCheck, label: "Secure authentication" },
  { icon: Bell, label: "Renewal alerts" },
  { icon: BarChart3, label: "Spending insights" },
];

export default function TrustSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-8 text-center border-y border-[var(--border)] bg-[var(--surface-secondary)]/50">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Built to give you a clearer picture of recurring spending.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
        {CAPABILITIES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <Icon size={16} className="text-[var(--primary)]" />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
