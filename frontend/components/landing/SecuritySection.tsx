"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Key, Server, ChevronDown, CheckCircle2 } from "lucide-react";

const PILLARS = [
  {
    icon: Lock,
    title: "Secure authentication",
    description: "Password hashing using bcrypt and hardened JWT access and refresh token flows.",
  },
  {
    icon: Key,
    title: "Protected sessions",
    description: "Active session tracking with instant device revocation whenever you choose.",
  },
  {
    icon: Server,
    title: "Encrypted connections",
    description: "All API communication is encrypted in transit using industry-standard TLS protocols.",
  },
  {
    icon: ShieldCheck,
    title: "Strict authorization",
    description: "Multi-tenant user data isolation ensures only you can access your subscriptions.",
  },
];

export default function SecuritySection() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section id="security" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] md:text-4xl">
          Your financial information deserves serious protection.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          Paywatch is built with privacy-first engineering. We only track subscription metadata and
          never store net-banking passwords or raw payment cards.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="pw-card p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--primary)]">
                <Icon size={18} />
              </div>
              <h3 className="mt-3.5 text-sm font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Expandable Technical Safeguards */}
      <div className="mx-auto mt-8 max-w-2xl text-center">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          <span>{showDetails ? "Hide technical details" : "How Paywatch protects your data"}</span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${showDetails ? "rotate-180" : ""}`}
          />
        </button>

        {showDetails && (
          <div className="pw-card mt-4 p-5 text-left text-xs leading-relaxed text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">
              Technical Security Safeguards:
            </p>
            <ul className="mt-2.5 space-y-2 list-disc pl-4">
              <li>
                <strong>Rate Limiting & Abuse Defense:</strong> Granular endpoint rate limiters backed
                by Redis guard against brute-force and DDoS attempts.
              </li>
              <li>
                <strong>Immutable Audit Logging:</strong> Activity middleware logs security-relevant
                actions (logins, session invalidations, password changes).
              </li>
              <li>
                <strong>Idempotency Guards:</strong> Double-charge and duplicate transaction guards on
                all subscription mutations.
              </li>
              <li>
                <strong>Zero Bank Credentials:</strong> We never scrape or custody your net-banking
                passwords or full credit card numbers.
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
