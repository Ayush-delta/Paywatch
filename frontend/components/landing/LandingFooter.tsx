import React from "react";
import Link from "next/link";

export default function LandingFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-14 text-xs text-[var(--text-secondary)]">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-5">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-white font-bold text-xs">
                P
              </div>
              <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                Paywatch
              </span>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
              Personal subscription and recurring-spending tracker. Know where your recurring money
              goes.
            </p>
          </div>

          {/* Column: PRODUCT */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Product
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/subscriptions" className="hover:text-[var(--text-primary)] transition-colors">
                  Subscriptions
                </Link>
              </li>
              <li>
                <Link href="/insights" className="hover:text-[var(--text-primary)] transition-colors">
                  Insights
                </Link>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[var(--text-primary)] transition-colors">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          {/* Column: COMPANY & SECURITY */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Security
            </p>
            <ul className="space-y-2">
              <li>
                <a href="#security" className="hover:text-[var(--text-primary)] transition-colors">
                  Security overview
                </a>
              </li>
              <li>
                <a href="#security" className="hover:text-[var(--text-primary)] transition-colors">
                  Privacy commitment
                </a>
              </li>
              <li>
                <a href="#security" className="hover:text-[var(--text-primary)] transition-colors">
                  Terms of service
                </a>
              </li>
            </ul>
          </div>

          {/* Column: ACCOUNT */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Account
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="hover:text-[var(--text-primary)] transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[var(--text-primary)] transition-colors">
                  Create account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 text-[11px] text-[var(--text-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} Paywatch. All rights reserved.</p>
          <p>Designed for conscious, calm personal financial management.</p>
        </div>
      </div>
    </footer>
  );
}
