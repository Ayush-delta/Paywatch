"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQS = [
  {
    q: "What is Paywatch?",
    a: "Paywatch is a personal subscription and recurring-spending tracker. It gives you a single calm dashboard to view all your recurring services, upcoming renewal dates, and monthly/annual recurring costs so you can avoid unwanted charges.",
  },
  {
    q: "How does Paywatch track subscriptions?",
    a: "Paywatch records your subscription details—such as service name, billing frequency, renewal date, and cost—and monitors their schedules in real time to alert you before upcoming renewals occur.",
  },
  {
    q: "Can I add subscriptions manually?",
    a: "Yes. You can add any subscription or recurring payment manually in seconds, set custom renewal cadences (monthly, quarterly, yearly), and assign categories.",
  },
  {
    q: "Will Paywatch access my bank account?",
    a: "No. Paywatch does not require or store your net-banking login credentials or bank account passwords. You maintain full sovereignty over your actual banking institutions.",
  },
  {
    q: "How does Paywatch protect my data?",
    a: "We use strong cryptographic standards: bcrypt password hashing, encrypted JWT tokens, strict user authorization guards, and encrypted connections (TLS 1.3). Your data is segregated per user account.",
  },
  {
    q: "Can I cancel my Paywatch account?",
    a: "Yes. You can delete or deactivate your account at any time from your account settings with complete removal of your personal session data.",
  },
  {
    q: "Is Paywatch free?",
    a: "Yes. Paywatch offers a free tier that allows you to organize, track, and monitor your personal subscriptions and renewals.",
  },
];

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Frequently asked questions
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          Everything you need to know about tracking your subscriptions with Paywatch.
        </p>
      </div>

      <div className="mt-12 space-y-3">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="pw-card overflow-hidden transition-all"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold text-[var(--text-primary)] md:text-base"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  size={18}
                  className={`text-[var(--text-muted)] transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[var(--primary)]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[var(--border)] bg-[var(--surface-secondary)]/50 p-5 text-xs leading-relaxed text-[var(--text-secondary)] md:text-sm">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
