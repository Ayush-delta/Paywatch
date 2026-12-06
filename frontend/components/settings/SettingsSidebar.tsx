"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UserRound,
  Landmark,
  Layers3,
  Bell,
  ShieldCheck,
  CreditCard,
  LockKeyhole,
  FileText,
  HelpCircle as CircleHelp,
} from "lucide-react";

export const SETTINGS_NAV_CORE = [
  {
    href: "/settings/profile",
    label: "Profile",
    description: "Personal details & password",
    icon: UserRound,
  },
  {
    href: "/settings/linked-accounts",
    label: "Linked Accounts",
    description: "Connected banks & cards",
    icon: Landmark,
  },
  {
    href: "/settings/connected-data",
    label: "Connected Data",
    description: "Permissions & synced data overview",
    icon: Layers3,
  },
  {
    href: "/settings/notifications",
    label: "Notifications",
    description: "Renewal alerts & delivery channels",
    icon: Bell,
  },
  {
    href: "/settings/security",
    label: "Security",
    description: "Active sessions & login history",
    icon: ShieldCheck,
  },
  {
    href: "/settings/billing",
    label: "Billing",
    description: "Paywatch plan & invoice history",
    icon: CreditCard,
  },
];

export const SETTINGS_NAV_SUPPORT = [
  {
    href: "/settings/privacy",
    label: "Privacy",
    description: "Data controls & export options",
    icon: LockKeyhole,
  },
  {
    href: "/settings/terms",
    label: "Terms of Service",
    description: "User agreement & policy details",
    icon: FileText,
  },
  {
    href: "/settings/support",
    label: "Help & Support",
    description: "Common FAQs & support contact",
    icon: CircleHelp,
  },
];

export default function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <nav className="space-y-6" aria-label="Settings navigation">
      <div>
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Account & Finance
        </p>
        <div className="mt-2 space-y-1">
          {SETTINGS_NAV_CORE.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                  isActive
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold"
                    : "text-black hover:bg-[var(--surface-secondary)]"
                }`}
              >
                <div
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-[var(--surface-secondary)] text-black group-hover:text-black"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold leading-tight ${
                      isActive ? "text-blue-600 dark:text-blue-400" : "text-black"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)] mt-0.5">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border)] pt-4">
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Trust & Legal
        </p>
        <div className="mt-2 space-y-1">
          {SETTINGS_NAV_SUPPORT.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                  isActive
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold"
                    : "text-black hover:bg-[var(--surface-secondary)]"
                }`}
              >
                <div
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-[var(--surface-secondary)] text-black group-hover:text-black"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold leading-tight ${
                      isActive ? "text-blue-600 dark:text-blue-400" : "text-black"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)] mt-0.5">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
