import React from "react";
import { UserPlus, PlusCircle, BellRing } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Create your account",
    description: "Sign up in 60 seconds with simple, secure authentication.",
    icon: UserPlus,
  },
  {
    num: "02",
    title: "Add your subscriptions",
    description: "Record your recurring services, billing amounts, and renewal dates.",
    icon: PlusCircle,
  },
  {
    num: "03",
    title: "Let Paywatch keep you informed",
    description: "Receive timely renewal notifications and clear monthly spending summaries.",
    icon: BellRing,
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
        Get organized in minutes.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
        A calm, straightforward onboarding process designed to give you clarity right away.
      </p>

      <div className="mt-12 grid gap-6 text-left md:grid-cols-3">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} className="pw-card p-6">
              <span className="text-xs font-bold text-[var(--primary)]">{step.num}</span>
              <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--primary)]">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
