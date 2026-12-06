import React from "react";
import { Clock, Layers, HelpCircle } from "lucide-react";

const PROBLEMS = [
  {
    step: "01",
    title: "Forgotten renewals",
    description: "Never lose track of when another payment is coming.",
    icon: Clock,
  },
  {
    step: "02",
    title: "Scattered subscriptions",
    description: "See your recurring services in one organized view.",
    icon: Layers,
  },
  {
    step: "03",
    title: "Unclear spending",
    description: "Understand how much your subscriptions cost every month and year.",
    icon: HelpCircle,
  },
];

export default function ProblemSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
        Subscriptions add up quietly.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
        Small recurring payments are easy to forget. Paywatch puts them in one place so you can
        understand what you're paying for and when.
      </p>

      <div className="mt-12 grid gap-6 text-left md:grid-cols-3">
        {PROBLEMS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="pw-card flex flex-col justify-between p-6 transition-all hover:border-[var(--primary)] hover:shadow-md"
            >
              <div>
                <span className="text-xs font-bold text-[var(--primary)]">{card.step}</span>
                <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--primary)]">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {card.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
