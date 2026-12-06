"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  WalletCards,
  Settings,
  LogOut,
  Bell,
  ArrowLeftRight,
  Lightbulb,
  Search,
  CalendarDays,
  Menu,
  X,
  Lock,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useEntitlementStore } from "@/store/useEntitlementStore";
import { FeatureKey } from "@/lib/types/entitlements";
import { apiClient } from "@/lib/api-client";
import SettingsPopover from "@/components/settings/SettingsPopover";
import { UpgradeModal } from "@/components/billing/UpgradeModal";

interface NavItem {
  href: string;
  label: string;
  icon: any;
  featureKey?: FeatureKey;
}

const nav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/calendar", label: "Upcoming", icon: CalendarDays, featureKey: "UPCOMING_CALENDAR" },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight, featureKey: "TRANSACTION_HISTORY" },
  { href: "/insights", label: "Insights", icon: Lightbulb, featureKey: "ADVANCED_INSIGHTS" },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/payment-methods", label: "Payment methods", icon: WalletCards },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const { entitlements, hasFeature, fetchEntitlements } = useEntitlementStore();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState<FeatureKey>("ADVANCED_INSIGHTS");
  const [headerSearch, setHeaderSearch] = useState("");

  useEffect(() => {
    if (signingOut) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    fetchEntitlements();
    apiClient
      .get("/notifications")
      .then((r) =>
        setUnread((r.data.data || []).filter((n: any) => !n.readAt).length)
      )
      .catch(() => {});
  }, [isAuthenticated, router, signingOut, fetchEntitlements]);

  const signout = async () => {
    setSigningOut(true);
    try {
      await apiClient.post("/auth/logout");
    } catch {}
    logout();
    router.replace("/");
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    if (item.featureKey && !hasFeature(item.featureKey)) {
      e.preventDefault();
      setOpen(false);
      setUpgradeFeature(item.featureKey);
      setUpgradeModalOpen(true);
      return;
    }
    setOpen(false);
  };

  return (
    <div className="dashboard-theme min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[246px] border-r border-[#e6e9ef] bg-white px-4 py-5 transition-transform lg:static lg:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Logo */}
          <div className="flex items-center justify-between px-2 mb-7">
            <Link href="/dashboard" className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white font-bold">
                P
              </span>
              <div>
                <p className="font-bold tracking-tight [letter-spacing:-0.02em]">Paywatch</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Personal finance
                </p>
              </div>
            </Link>
            <button
              onClick={() => setOpen(false)}
              className="lg:hidden text-slate-500"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {nav.map((item) => {
              const { href, label, icon: Icon, featureKey } = item;
              const active = path === href || path.startsWith(href + "/");
              const isLocked = Boolean(featureKey && !hasFeature(featureKey));

              return (
                <Link
                  onClick={(e) => handleNavClick(e, item)}
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                    active
                      ? "bg-[#eef2ff] text-[#3657d6]"
                      : "text-black hover:bg-slate-100 hover:text-black"
                  }`}
                >
                  <Icon size={17} className={active ? "text-[#3657d6]" : "text-black"} />
                  <span className={active ? "text-[#3657d6]" : "text-black"}>{label}</span>
                  {isLocked && (
                    <span className="ml-auto inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-700">
                      <Lock size={10} strokeWidth={2.5} />
                      <span>PRO</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom user / sign out section */}
          <div className="mt-auto pt-8">
            <Link
              href="/notifications"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-black hover:bg-slate-100"
            >
              <Bell size={17} className="text-black" />
              <span className="text-black">Notifications</span>
              {unread > 0 && (
                <span className="ml-auto rounded-full bg-[#3657d6] px-1.5 text-[10px] text-white">
                  {unread}
                </span>
              )}
            </Link>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 px-2">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-200 text-xs font-bold text-black">
                  {user?.name?.slice(0, 1).toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-black">
                    {user?.name || "Account"}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">
                    {user?.email || ""}
                  </p>
                </div>
              </div>

              <button
                onClick={signout}
                className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-black hover:bg-red-50 hover:text-red-600 transition"
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </aside>

        {open && (
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-slate-900/10 lg:hidden"
          />
        )}

        {/* Content Area */}
        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[70px] items-center gap-4 border-b border-[#e6e9ef] bg-white/90 px-4 backdrop-blur md:px-7">
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden text-slate-500"
            >
              <Menu size={20} />
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = headerSearch.trim();
                const targetBase = path === "/transactions" ? "/transactions" : "/subscriptions";
                router.push(q ? `${targetBase}?search=${encodeURIComponent(q)}` : targetBase);
              }}
              className="relative max-w-md flex-1"
            >
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                className="pw-input !pl-10 bg-[#f8f9fb] border-transparent"
                placeholder="Search subscriptions, transactions..."
                aria-label="Search subscriptions or transactions"
              />
            </form>

            <div className="flex items-center gap-2">
              <Link
                href="/notifications"
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                <Bell size={16} />
              </Link>
              <SettingsPopover user={user} onSignOut={signout} />
              <div className="hidden h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 sm:flex">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                  {user?.name?.slice(0, 1).toUpperCase() || "U"}
                </span>
                <span className="max-w-24 truncate text-xs font-semibold">
                  {user?.name || "Account"}
                </span>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-[1380px] p-4 md:p-7">{children}</main>
        </section>
      </div>

      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        featureKey={upgradeFeature}
        onSuccess={() => {
          setUpgradeModalOpen(false);
        }}
      />
    </div>
  );
}
