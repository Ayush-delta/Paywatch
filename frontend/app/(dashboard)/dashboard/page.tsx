"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  IndianRupee,
  TrendingDown,
  ChevronRight,
  Plus,
  X,
  Sparkles,
  PieChart,
  Lightbulb,
  AlertCircle,
  RefreshCw,
  Clock,
  Layers,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Spinner } from "@/components/ui";
import { useAuthStore } from "@/store/useAuthStore";

// Formatting helpers
const money = (cents: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format((cents || 0) / 100);

const dateStr = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

function getGreeting(name?: string) {
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const firstName = name ? name.trim().split(" ")[0] : "there";
  return `Good ${timeOfDay}, ${firstName}.`;
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Quick Add Subscription modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [form, setForm] = useState({
    name: "",
    price: "",
    currency: "INR",
    frequency: "monthly",
    category: "Entertainment",
    paymentMethod: "",
    renewalDate: "",
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await apiClient.get("/dashboard");
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Modal ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const handleAddSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsLimitReached(false);
    setSaving(true);
    try {
      const priceNumber = parseFloat(form.price);
      if (isNaN(priceNumber) || priceNumber <= 0) {
        setFormError("Please enter a valid amount.");
        setSaving(false);
        return;
      }

      const payload = {
        name: form.name.trim(),
        priceCents: Math.round(priceNumber * 100),
        currency: form.currency,
        frequency: form.frequency,
        category: form.category,
        paymentMethod: form.paymentMethod.trim() || undefined,
        renewalDate: form.renewalDate ? new Date(form.renewalDate).toISOString() : undefined,
      };

      await apiClient.post("/subscriptions", payload);
      setIsModalOpen(false);
      setIsLimitReached(false);
      setForm({
        name: "",
        price: "",
        currency: "INR",
        frequency: "monthly",
        category: "Entertainment",
        paymentMethod: "",
        renewalDate: "",
      });
      // Re-fetch dashboard data so it switches seamlessly to populated state
      await loadDashboard();
    } catch (err: any) {
      if (err.response?.data?.code === "FREE_PLAN_LIMIT_REACHED") {
        setIsLimitReached(true);
        setFormError(
          err.response?.data?.error ||
            "Free plan is limited to 4 subscriptions. Upgrade to Paywatch Premium for unlimited subscriptions."
        );
      } else {
        setFormError(err.response?.data?.error || "Failed to create subscription. Please check details.");
      }
    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. LOADING STATE (Skeletons)
  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton greeting */}
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
          <div className="h-7 w-64 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-4 w-96 rounded bg-slate-200 animate-pulse" />
        </div>

        {/* Skeleton card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="h-3 w-28 rounded bg-slate-200 animate-pulse" />
          <div className="mt-3 h-8 w-36 rounded bg-slate-200 animate-pulse" />
          <div className="mt-2 h-3 w-64 rounded bg-slate-200 animate-pulse" />
        </div>

        {/* Skeleton main onboarding card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm space-y-4">
          <div className="h-3 w-24 rounded bg-slate-200 animate-pulse" />
          <div className="h-6 w-72 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-4 w-full max-w-lg rounded bg-slate-200 animate-pulse" />
          <div className="h-10 w-44 rounded-xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. ERROR STATE
  // ---------------------------------------------------------------------------
  if (error) {
    return (
      <div className="space-y-6">
        <SectionTitle
          eyebrow="OVERVIEW"
          title={getGreeting(user?.name)}
          description="A clear view of the recurring money leaving your accounts."
        />
        <div className="pw-card p-10 text-center max-w-lg mx-auto">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-500 mb-4">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Couldn't load your dashboard.</h2>
          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
            Please try again. Your subscription data hasn't been changed.
          </p>
          <button
            onClick={loadDashboard}
            className="pw-button pw-button-primary mt-5 inline-flex items-center gap-2"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const activeSubscriptionsCount = Number(summary.activeSubscriptions || 0);
  const isFirstTimeUser = activeSubscriptionsCount === 0;

  // ---------------------------------------------------------------------------
  // 3. EMPTY STATE (FIRST-TIME USER ONBOARDING EXPERIENCE)
  // ---------------------------------------------------------------------------
  if (isFirstTimeUser) {
    return (
      <div className="space-y-6">
        {/* 1. Page Greeting */}
        <SectionTitle
          eyebrow="OVERVIEW"
          title={getGreeting(user?.name)}
          description="A clear view of the recurring money leaving your accounts."
        />

        {/* 2. Recurring Spending Summary (Intentional ₹0) */}
        <div className="pw-card p-6 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recurring spending
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [letter-spacing:-0.03em]">
              ₹0
            </span>
            <span className="text-xs font-semibold text-slate-400">per month</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Start tracking your subscriptions to see your recurring monthly spend.
          </p>
        </div>

        {/* 3. Primary Empty-State Card (GET STARTED) */}
        <div className="pw-card relative overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#eef2ff] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#3657d6]">
                <Sparkles size={12} />
                Get Started
              </span>

              <h2 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Let's get your subscriptions organized.
              </h2>

              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
                Add your first subscription and Paywatch will keep track of your recurring payments,
                upcoming renewals, and monthly spending.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="pw-button pw-button-primary h-11 px-5 text-sm shadow-md hover:shadow-lg transition-all"
                >
                  <Plus size={16} />
                  <span>Add subscription</span>
                </button>
                <p className="text-[12px] text-slate-400">
                  You can add more subscriptions anytime.
                </p>
              </div>
            </div>

            {/* Subtle Abstract Financial Art/Badge */}
            <div className="hidden md:flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-[#f8f9fc] p-5 w-44 shrink-0 text-center">
              <div className="relative mb-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-sm border border-slate-200/80 text-[#3657d6]">
                  <CreditCard size={22} />
                </div>
                <div className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white shadow-sm">
                  <ArrowUpRight size={13} />
                </div>
              </div>
              <p className="text-[11px] font-bold text-slate-700">Track & Protect</p>
              <p className="mt-0.5 text-[10px] text-slate-400">Audit-ready ledger</p>
            </div>
          </div>
        </div>

        {/* 4. Upcoming Payments & 5. Where Your Money Goes (Side by Side Grid) */}
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          {/* Upcoming Payments Empty State */}
          <div className="pw-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Upcoming payments</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Your next recurring commitments
                </p>
              </div>
              <Link
                href="/subscriptions"
                className="text-xs font-semibold text-[#3657d6] hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="p-8 sm:p-10 text-center flex flex-col items-center justify-center">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-400">
                <CalendarDays size={18} />
              </div>
              <p className="text-sm font-semibold text-slate-900">No upcoming renewals</p>
              <p className="mt-1 max-w-sm text-xs text-slate-400 leading-relaxed">
                Add subscriptions and Paywatch will keep the timeline updated.
              </p>
            </div>
          </div>

          {/* Where Your Money Goes Empty State */}
          <div className="pw-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Where your money goes</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">Monthly equivalent</p>
              </div>
              <span className="text-slate-300">
                <PieChart size={17} />
              </span>
            </div>

            <div className="mt-8 mb-4 text-center flex flex-col items-center justify-center">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-400">
                <Layers size={18} />
              </div>
              <p className="text-xs font-medium text-slate-500">
                Your category breakdown will appear here.
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Categories are computed automatically as subscriptions are tracked.
              </p>
            </div>
          </div>
        </div>

        {/* 6. Paywatch Insights Empty State */}
        <div className="pw-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Paywatch insights</h3>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Simple signals from your recurring commitments
              </p>
            </div>
            <span className="text-amber-500">
              <Lightbulb size={17} />
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-[#fafbfc] p-4 sm:p-5">
            <p className="text-sm font-bold text-slate-900">
              Your insights will appear as you add subscriptions.
            </p>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
              Paywatch will highlight price changes, upcoming renewals, duplicate subscriptions,
              and potential savings opportunities.
            </p>
          </div>
        </div>

        {/* QUICK ADD SUBSCRIPTION MODAL */}
        {renderAddModal()}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. POPULATED STATE (ACTIVE SUBSCRIPTIONS EXIST)
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Populated Greeting */}
      <SectionTitle
        eyebrow="OVERVIEW"
        title={getGreeting(user?.name)}
        description="A clear view of the recurring money leaving your accounts."
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="pw-button pw-button-secondary"
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
            <Link href="/subscriptions" className="pw-button pw-button-primary">
              <span>Manage subscriptions</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        }
      />

      {/* 5 Metric Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card className="p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Recurring spend</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {money(summary.monthlyRecurringCents || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">per month</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <IndianRupee size={18} />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <TrendingDown size={13} />
            <span>Keep an eye on renewals</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Projected yearly</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {money(summary.annualRecurringCents || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">12-month commitment</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={18} />
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Active subscriptions</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {activeSubscriptionsCount}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">currently tracked</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <CreditCard size={18} />
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Lifetime savings</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {money(summary.lifetimeSavingsCents || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">from tracked cancellations</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingDown size={18} />
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Next 30 days</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {money(summary.upcoming30DayCents || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">scheduled renewals</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowUpRight size={18} />
            </span>
          </div>
        </Card>
      </div>

      {/* Grid: Upcoming Payments & Category Breakdown */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">Upcoming payments</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Your next recurring commitments
              </p>
            </div>
            <Link
              href="/subscriptions"
              className="text-xs font-bold text-[#3657d6] hover:underline"
            >
              View all
            </Link>
          </div>

          {data?.upcoming?.length ? (
            <div className="divide-y divide-slate-50">
              {data.upcoming.map((s: any) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between px-5 py-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs font-extrabold text-slate-600">
                      {s.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{s.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {s.category} · {dateStr(s.renewalDate)}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-slate-900">
                    {money(s.priceCents, s.currency)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              No renewals scheduled in the immediate future.
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Where your money goes</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Monthly equivalent</p>
            </div>
            <Link href="/insights" className="text-slate-400 hover:text-slate-600">
              <ChevronRight size={17} />
            </Link>
          </div>

          <div className="mt-6 space-y-5">
            {(data?.categoryBreakdown || []).slice(0, 6).map((x: any) => {
              const maxSpend = Math.max(1, summary.monthlyRecurringCents || 1);
              const percent = Math.max(4, Math.round((x.amountCents / maxSpend) * 100));
              return (
                <div key={x.category}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-semibold text-slate-600">{x.category}</span>
                    <span className="font-bold text-slate-900">{money(x.amountCents)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-slate-800 transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!data?.categoryBreakdown?.length && (
              <p className="py-8 text-center text-sm text-slate-400">
                Category data appears as subscriptions are added.
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Paywatch Insights Section */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Paywatch insights</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Simple signals from your recurring commitments
            </p>
          </div>
          <Link href="/insights" className="text-xs font-bold text-[#3657d6] hover:underline">
            See insights
          </Link>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(data?.insights || []).map((i: any) => (
            <div key={i.title} className="rounded-xl border border-slate-100 bg-[#fafbfc] p-4">
              <p className="text-sm font-bold text-slate-900">{i.title}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{i.message}</p>
            </div>
          ))}
          {!data?.insights?.length && (
            <p className="col-span-2 py-4 text-xs text-slate-400">
              Insights will update as your recurring expenses change.
            </p>
          )}
        </div>
      </Card>

      {/* QUICK ADD SUBSCRIPTION MODAL */}
      {renderAddModal()}
    </div>
  );

  // ---------------------------------------------------------------------------
  // REUSABLE ADD SUBSCRIPTION MODAL
  // ---------------------------------------------------------------------------
  function renderAddModal() {
    if (!isModalOpen) return null;

    return (
      <div
        className="fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={() => setIsModalOpen(false)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div
          className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 id="modal-title" className="text-lg font-bold text-slate-900">
                Add subscription
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Track a recurring commitment and keep your renewals in view.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {formError && (
            <div
              className={`mt-4 rounded-xl border p-3 text-xs flex items-center justify-between gap-3 ${
                isLimitReached
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-600"
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{formError}</span>
              </div>
              {isLimitReached && (
                <Link
                  href="/settings/billing"
                  className="pw-button text-[11px] py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white shrink-0 font-bold rounded-lg shadow-sm"
                >
                  Upgrade to Premium
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleAddSubscription} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2 block text-xs font-bold text-slate-700">
              Service Name
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="pw-input mt-1.5"
                placeholder="e.g. Netflix, Spotify, AWS"
                autoFocus
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Amount (₹)
              <input
                required
                type="number"
                step="any"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="pw-input mt-1.5"
                placeholder="e.g. 649"
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Frequency
              <select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className="pw-input mt-1.5"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="quarterly">Quarterly</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="pw-input mt-1.5"
              >
                <option value="Entertainment">Entertainment</option>
                <option value="Software">Software</option>
                <option value="Utilities">Utilities</option>
                <option value="Fitness">Fitness</option>
                <option value="Education">Education</option>
                <option value="Shopping">Shopping</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Next Renewal Date
              <input
                required
                type="date"
                value={form.renewalDate}
                onChange={(e) => setForm({ ...form, renewalDate: e.target.value })}
                className="pw-input mt-1.5"
              />
            </label>

            <label className="sm:col-span-2 block text-xs font-bold text-slate-700">
              Payment Method (Optional)
              <input
                type="text"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="pw-input mt-1.5"
                placeholder="e.g. HDFC Credit Card, UPI"
              />
            </label>

            <div className="sm:col-span-2 mt-2 flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="pw-button pw-button-secondary h-10 px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="pw-button pw-button-primary h-10 px-5 text-xs font-bold"
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <Spinner />
                    <span>Saving...</span>
                  </span>
                ) : (
                  <span>Add subscription</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
}
