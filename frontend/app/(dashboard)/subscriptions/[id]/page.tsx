"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pause, Play, Trash2, Clock3 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Spinner, StatusBadge } from "@/components/ui";

interface SubscriptionEvent {
  id: string;
  type: string;
  previousValue?: any;
  newValue?: any;
  createdAt: string;
}

interface SubscriptionInvoice {
  id: string;
  number: number;
  amountCents: number;
  currency?: string;
  status: string;
  createdAt: string;
}

interface SubscriptionDetailData {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  currency: string;
  frequency: string;
  status: string;
  startDate: string;
  renewalDate: string;
  paymentMethod?: string;
  events?: SubscriptionEvent[];
  invoices?: SubscriptionInvoice[];
}

const money = (c: number, cur = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: cur,
    maximumFractionDigits: 0,
  }).format(c / 100);

export default function SubscriptionDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [sub, setSub] = useState<SubscriptionDetailData | null>(null);

  useEffect(() => {
    if (!id) return;
    apiClient
      .get(`/subscriptions/${id}`)
      .then((r) => setSub(r.data.data))
      .catch(() => router.replace("/subscriptions"));
  }, [id, router]);

  if (!sub) {
    return (
      <div className="grid min-h-60 place-items-center">
        <Spinner />
      </div>
    );
  }

  const action = async (type: string) => {
    if (type === "cancel" && !confirm("Cancel this subscription?")) return;
    try {
      await apiClient.put(`/subscriptions/${id}/${type}`);
      const r = await apiClient.get(`/subscriptions/${id}`);
      setSub(r.data.data);
    } catch (err) {
      console.error(`Failed to perform ${type} on subscription`, err);
    }
  };

  const annualizedMultiplier =
    sub.frequency === "yearly"
      ? 1
      : sub.frequency === "quarterly"
      ? 4
      : sub.frequency === "weekly"
      ? 52
      : 12;

  return (
    <div className="space-y-6">
      <Link
        href="/subscriptions"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition"
      >
        <ArrowLeft size={15} />
        Back to subscriptions
      </Link>

      <SectionTitle
        eyebrow={sub.category}
        title={sub.name}
        description="Subscription details, invoice history and change timeline."
        action={<StatusBadge status={sub.status} />}
      />

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <Card className="p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-400">Recurring cost</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {money(sub.priceCents, sub.currency)}
              </p>
              <p className="text-xs text-slate-400">per {sub.frequency}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Annualized</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {money(sub.priceCents * annualizedMultiplier, sub.currency)}
              </p>
            </div>
          </div>

          <div className="my-6 h-px bg-slate-100" />

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <p className="text-[11px] text-slate-400">Started</p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {new Date(sub.startDate).toLocaleDateString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Next renewal</p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {new Date(sub.renewalDate).toLocaleDateString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Payment</p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {sub.paymentMethod || "Not specified"}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {sub.status !== "canceled" && (
              <button
                onClick={() => action("pause")}
                className="pw-button pw-button-secondary"
              >
                {sub.status === "paused" ? <Play size={14} /> : <Pause size={14} />}
                {sub.status === "paused" ? "Resume" : "Pause"}
              </button>
            )}
            {sub.status !== "canceled" && (
              <button
                onClick={() => action("cancel")}
                className="pw-button pw-button-danger"
              >
                <Trash2 size={14} />
                Cancel
              </button>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-bold text-slate-900">Change history</h2>
          <div className="mt-5 space-y-4">
            {(sub.events || []).length > 0 ? (
              sub.events?.map((e) => (
                <div key={e.id} className="flex gap-3">
                  <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600">
                    <Clock3 size={13} />
                  </div>
                  <div>
                    <p className="text-xs font-bold capitalize text-slate-800">
                      {e.type.replaceAll("_", " ")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(e.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No events logged yet.</p>
            )}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Invoices</h2>
        </div>
        {(sub.invoices || []).length ? (
          <table className="pw-table w-full">
            <thead>
              <tr>
                <th className="text-left">Invoice</th>
                <th className="text-left">Date</th>
                <th className="text-left">Amount</th>
                <th className="text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {sub.invoices?.map((i) => (
                <tr key={i.id}>
                  <td className="font-mono text-xs font-semibold text-slate-800">
                    #{i.number}
                  </td>
                  <td>{new Date(i.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="font-bold text-slate-900">
                    {money(i.amountCents, i.currency || sub.currency)}
                  </td>
                  <td>
                    <StatusBadge status={i.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-7 text-sm text-slate-400">
            No invoices have been generated for this subscription.
          </div>
        )}
      </Card>
    </div>
  );
}
