"use client";

import React from "react";
import { FileText, ShieldCheck, Scale, ExternalLink } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Terms of Service
            </h2>
            <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
              Version 2.4
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Last updated: September 15, 2026
          </p>
        </div>
      </div>

      {/* Document Content */}
      <div className="pw-card p-6 sm:p-8 space-y-6 text-xs text-[var(--text-secondary)] leading-relaxed">
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            1. Acceptance of Terms
          </h3>
          <p>
            By accessing or using Paywatch (&quot;the Service&quot;), provided by Paywatch Technologies, you agree to be bound by these Terms of Service. If you do not agree to all terms and conditions outlined herein, you may not access or use the application.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            2. Service Description & Financial Tracking
          </h3>
          <p>
            Paywatch provides personal subscription intelligence, recurring payment monitoring, upcoming charge alerts, and expense analytics. Paywatch is not a registered financial advisor, credit rating agency, or banking institution. All analytical insights and projections provided are for personal informational purposes only.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            3. Account Registration & Security
          </h3>
          <p>
            You are responsible for maintaining the confidentiality of your login credentials and for all activities occurring under your account. You agree to notify Paywatch immediately of any unauthorized access, compromised session, or security breach.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            4. Financial Account Connections & Data Permissions
          </h3>
          <p>
            When connecting bank accounts, credit cards, or financial feeds, you authorize Paywatch and its certified account aggregators to retrieve read-only ledger metadata, transaction descriptions, and balances. Paywatch does not initiate financial debits or money transfers on your behalf without explicit payment authorization. You may revoke institution access at any time via Linked Accounts.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            5. Subscription Reminders & Notifications
          </h3>
          <p>
            While Paywatch strives to deliver timely renewal alerts, notification delivery can be impacted by carrier filters, device settings, or aggregator sync latencies. Paywatch is not liable for unintended subscription renewals resulting from third-party notification delivery failures.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            6. Plan Billing & Cancellations
          </h3>
          <p>
            Paid Paywatch memberships (e.g. Paywatch Pro) renew automatically on each recurring billing date until cancelled. You may cancel your membership at any time under Billing Settings, retaining access until the end of the active billing interval.
          </p>
        </section>

        <section className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            7. Limitation of Liability
          </h3>
          <p>
            To the maximum extent permitted by applicable law, Paywatch shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of the service or reliance on subscription alerts.
          </p>
        </section>
      </div>
    </div>
  );
}
