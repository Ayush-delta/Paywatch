"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ToastProvider } from "@/components/settings/Toast";
import SettingsSidebar, {
  SETTINGS_NAV_CORE,
  SETTINGS_NAV_SUPPORT,
} from "@/components/settings/SettingsSidebar";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRoot = pathname === "/settings";

  const allItems = [...SETTINGS_NAV_CORE, ...SETTINGS_NAV_SUPPORT];
  const activeItem = allItems.find((item) => item.href === pathname);

  return (
    <ToastProvider>
      <div className="mx-auto max-w-6xl pb-16 pt-2">
        {/* Top Header */}
        <div className="mb-6 flex flex-col gap-1 border-b border-[var(--border)] pb-5">
          <div className="flex items-center gap-3">
            {!isRoot && (
              <Link
                href="/settings"
                className="md:hidden inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
                aria-label="Back to settings menu"
              >
                <ArrowLeft size={14} />
                <span>Settings</span>
              </Link>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isRoot ? "Settings" : activeItem?.label || "Settings"}
            </h1>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {isRoot
              ? "Manage your Paywatch profile, connected accounts, security sessions, and privacy preferences."
              : activeItem?.description || "Manage your account settings"}
          </p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr] gap-8 items-start">
          {/* Sidebar Navigation: Visible on desktop; on mobile only when on /settings */}
          <aside className="hidden md:block pw-card p-4 sticky top-6 self-start">
            <SettingsSidebar />
          </aside>

          {/* Main Content Area */}
          <main className="min-w-0">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
