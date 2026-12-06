"use client";

import { useEffect, useState } from "react";
import { Search, ScanSearch } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner } from "@/components/ui";
import { PremiumFeatureGuard } from "@/components/billing/PremiumFeatureGuard";

const money = (c: number, cur = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: cur,
    maximumFractionDigits: 0,
  }).format(c / 100);

function TransactionsContent() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("search");
      if (q) setSearch(q);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      apiClient
        .get("/transactions", {
          params: { search: search || undefined, limit: 100 },
        })
        .then((r) => setData(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [search]);

  const handleDetectRecurring = async () => {
    setDetecting(true);
    try {
      const r = await apiClient.get("/detection/recurring-candidates");
      setCandidates(r.data.data || []);
    } catch {
      setCandidates([]);
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Money movement"
        title="Transactions"
        description="A searchable view of recurring and imported payment activity."
        action={
          <button
            onClick={handleDetectRecurring}
            className="pw-button pw-button-secondary"
          >
            <ScanSearch size={14} />
            {detecting ? "Analyzing..." : "Find recurring charges"}
          </button>
        }
      />

      <Card className="p-4">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pw-input !pl-10"
            placeholder="Search merchant..."
          />
        </div>
      </Card>

      {candidates.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold">Potential recurring payments</h2>
              <p className="text-[11px] text-slate-400">
                Detected from transaction timing and amount patterns.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {candidates.slice(0, 6).map((c: any) => (
              <div
                key={c.normalizedMerchant}
                className="rounded-xl border border-slate-100 bg-[#fafbfc] p-4"
              >
                <div className="flex justify-between">
                  <p className="text-sm font-bold">{c.merchant}</p>
                  <span className="text-xs font-extrabold text-emerald-600">
                    {c.confidence}%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  ~{c.frequency} · {c.occurrences} observed payments ·{" "}
                  {money(c.averageAmountCents)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {loading ? (
        <div className="grid min-h-40 place-items-center">
          <Spinner />
        </div>
      ) : !data.length ? (
        <Empty
          title="No transactions"
          description="Imported transaction activity will appear here when available."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="pw-table w-full">
              <thead>
                <tr>
                  <th className="text-left">Merchant</th>
                  <th className="text-left">Category</th>
                  <th className="text-left">Date</th>
                  <th className="text-left">Amount</th>
                  <th className="text-left">Recurring confidence</th>
                </tr>
              </thead>
              <tbody>
                {data.map((t) => (
                  <tr key={t.id}>
                    <td className="font-bold text-slate-900">{t.merchant}</td>
                    <td>{t.category}</td>
                    <td>
                      {new Date(t.transactionDate).toLocaleDateString("en-IN")}
                    </td>
                    <td className="font-bold text-slate-900">
                      {money(t.amountCents, t.currency)}
                    </td>
                    <td>
                      {t.recurringScore == null ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span className="font-bold text-emerald-600">
                          {t.recurringScore}%
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function Transactions() {
  return (
    <PremiumFeatureGuard featureKey="TRANSACTION_HISTORY">
      <TransactionsContent />
    </PremiumFeatureGuard>
  );
}
