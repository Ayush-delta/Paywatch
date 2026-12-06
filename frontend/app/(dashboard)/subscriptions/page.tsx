"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pause,
  Play,
  Trash2,
  X,
  Sparkles,
  AlertCircle,
  Crown,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner, StatusBadge } from "@/components/ui";
import { UpgradeModal } from "@/components/billing/UpgradeModal";

interface SubscriptionItem {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  frequency: string;
  category: string;
  renewalDate: string;
  status: string;
  paymentMethod?: string;
}

interface TierInfo {
  isPremium: boolean;
  limit: number | null;
  activeCount?: number;
}

const money = (c: number, cur = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: cur,
    maximumFractionDigits: 0,
  }).format(c / 100);

const days = (d: string) =>
  Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000));

export default function Subscriptions() {
  const [items, setItems] = useState<SubscriptionItem[]>([]);
  const [tier, setTier] = useState<TierInfo>({ isPremium: false, limit: 4 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(false);
  const [upgradeModal, setUpgradeModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    priceCents: "",
    currency: "INR",
    frequency: "monthly",
    category: "Other",
    renewalDate: "",
  });

  const load = () => {
    setLoading(true);
    apiClient
      .get("/subscriptions", {
        params: {
          search: search || undefined,
          status: status || undefined,
          limit: 100,
        },
      })
      .then((r) => {
        setItems(r.data.data || []);
        if (r.data.tier) {
          setTier(r.data.tier);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("search");
      if (q) setSearch(q);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search, status]);

  const active = useMemo(
    () => items.filter((x) => x.status === "active"),
    [items]
  );

  const activeCount = useMemo(
    () => items.filter((x) => x.status === "active" || x.status === "paused").length,
    [items]
  );

  const isAtLimit = !tier.isPremium && activeCount >= 4;

  const handleOpenAddModal = () => {
    if (isAtLimit) {
      setUpgradeModal(true);
      return;
    }
    setFormError(null);
    setModal(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiClient.post("/subscriptions", {
        ...form,
        priceCents: Number(form.priceCents),
        renewalDate: form.renewalDate
          ? new Date(form.renewalDate).toISOString()
          : undefined,
      });
      setModal(false);
      setForm({
        name: "",
        priceCents: "",
        currency: "INR",
        frequency: "monthly",
        category: "Other",
        renewalDate: "",
      });
      load();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error || "Failed to create subscription.";
      if (err.response?.data?.code === "FREE_PLAN_LIMIT_REACHED") {
        setModal(false);
        setUpgradeModal(true);
      } else {
        setFormError(errorMsg);
      }
    } finally {
      setSaving(false);
    }
  };

  const action = async (id: string, type: "pause" | "cancel") => {
    if (type === "cancel" && !confirm("Cancel this subscription?")) return;
    try {
      await apiClient.put(`/subscriptions/${id}/${type}`);
      load();
    } catch (err) {
      console.error(`Failed to ${type} subscription`, err);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Recurring commitments"
        title="Subscriptions"
        description={`${active.length} active subscriptions · keep every renewal in view.`}
        action={
          <div className="flex items-center gap-3">
            {!tier.isPremium ? (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  activeCount >= 4
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <span>{activeCount}/4 Free Subscriptions</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Crown size={13} />
                <span>Premium · Unlimited</span>
              </span>
            )}
            <button
              onClick={handleOpenAddModal}
              className="pw-button pw-button-primary inline-flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>Add subscription</span>
            </button>
          </div>
        }
      />

      {/* Free Plan Limit Notice Bar */}
      {!tier.isPremium && activeCount >= 3 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="text-amber-600 dark:text-amber-400 shrink-0" size={18} />
            <p className="text-xs text-amber-900 dark:text-amber-200">
              {activeCount >= 4
                ? "You have reached the Free tier limit of 4 subscriptions. Upgrade to Premium to track unlimited recurring services."
                : "You have 1 subscription slot remaining on your Free plan."}
            </p>
          </div>
          <Link
            href="/settings/billing"
            className="pw-button text-xs py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white shrink-0"
          >
            Upgrade to Premium
          </Link>
        </div>
      )}

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pw-input !pl-10"
              placeholder="Search subscriptions..."
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="pw-input md:w-44"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="past_due">Past due</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="grid min-h-48 place-items-center">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <Empty
          title="No subscriptions yet"
          description="Add your first recurring commitment and Paywatch will calculate its monthly and annual impact."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="pw-table w-full">
              <thead>
                <tr>
                  <th className="text-left">Service</th>
                  <th className="text-left">Category</th>
                  <th className="text-left">Cost</th>
                  <th className="text-left">Renewal</th>
                  <th className="text-left">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link
                        href={`/subscriptions/${s.id}`}
                        className="flex items-center gap-3 hover:text-[#3657d6] transition"
                      >
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                          {s.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span>
                          <span className="block font-bold text-slate-900 dark:text-slate-100">
                            {s.name}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            {s.paymentMethod || "Payment method not set"}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td>{s.category}</td>
                    <td>
                      <b className="text-slate-900 dark:text-slate-100">
                        {money(s.priceCents, s.currency)}
                      </b>
                      <span className="text-[10px] text-slate-400">
                        {" "}
                        / {s.frequency}
                      </span>
                    </td>
                    <td>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {new Date(s.renewalDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {days(s.renewalDate)} days
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={s.status} />
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {s.status !== "canceled" && (
                          <button
                            title={s.status === "paused" ? "Resume" : "Pause"}
                            onClick={() => action(s.id, "pause")}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                          >
                            {s.status === "paused" ? (
                              <Play size={14} />
                            ) : (
                              <Pause size={14} />
                            )}
                          </button>
                        )}
                        {s.status !== "canceled" && (
                          <button
                            title="Cancel"
                            onClick={() => action(s.id, "cancel")}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <Link
                          href={`/subscriptions/${s.id}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          <MoreHorizontal size={15} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Subscription Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Add subscription
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Track a recurring payment manually ({activeCount}/4 used on Free tier).
                </p>
              </div>
              <button
                onClick={() => setModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                Service Name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="pw-input mt-1"
                  placeholder="e.g. Netflix, Spotify, AWS"
                />
              </label>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Amount
                <input
                  required
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.priceCents ? Number(form.priceCents) / 100 : ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      priceCents: String(Math.round(Number(e.target.value) * 100)),
                    })
                  }
                  className="pw-input mt-1"
                  placeholder="649"
                />
              </label>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Currency
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="pw-input mt-1"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </label>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Frequency
                <select
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  className="pw-input mt-1"
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </label>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Category
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="pw-input mt-1"
                >
                  <option>Entertainment</option>
                  <option>Software</option>
                  <option>Utilities</option>
                  <option>Fitness</option>
                  <option>Education</option>
                  <option>Shopping</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="sm:col-span-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                Next Renewal Date
                <input
                  required
                  type="date"
                  value={form.renewalDate}
                  onChange={(e) => setForm({ ...form, renewalDate: e.target.value })}
                  className="pw-input mt-1"
                />
              </label>

              <button
                disabled={saving}
                type="submit"
                className="pw-button pw-button-primary sm:col-span-2 mt-2 py-2.5 font-bold"
              >
                {saving ? <Spinner /> : "Add subscription"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Upgrade Limit Modal */}
      <UpgradeModal
        isOpen={upgradeModal}
        onClose={() => setUpgradeModal(false)}
        featureKey="SUBSCRIPTION_TRACKING"
        onSuccess={() => {
          load();
        }}
      />
    </div>
  );
}
