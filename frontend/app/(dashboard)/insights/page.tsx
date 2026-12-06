"use client";

import { useEffect, useState } from "react";
import { Lightbulb, ArrowUpRight, ShieldCheck } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner } from "@/components/ui";
import { PremiumFeatureGuard } from "@/components/billing/PremiumFeatureGuard";

const money = (c: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(c / 100);

function InsightsContent() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/insights")
      .then((r) => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Intelligence"
        title="Insights"
        description="Useful signals derived from the recurring commitments you track."
      />

      {loading ? (
        <div className="grid min-h-40 place-items-center">
          <Spinner />
        </div>
      ) : !data?.opportunities?.length ? (
        <Empty
          title="No opportunities yet"
          description="As Paywatch sees more subscription history, it will surface duplicate categories and price changes."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.opportunities.map((o: any, i: number) => (
            <Card key={i} className="p-5">
              <div className="flex gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <Lightbulb size={18} />
                </span>
                <div>
                  <p className="font-bold">{o.title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {o.message}
                  </p>
                  {o.potentialMonthlyCents > 0 && (
                    <p className="mt-3 text-sm font-extrabold">
                      Potential impact: {money(o.potentialMonthlyCents)}
                      <span className="text-[10px] font-medium text-slate-400">
                        {" "}
                        / month
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <ShieldCheck size={13} />
                Review before making changes
                <ArrowUpRight size={12} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Insights() {
  return (
    <PremiumFeatureGuard featureKey="ADVANCED_INSIGHTS">
      <InsightsContent />
    </PremiumFeatureGuard>
  );
}
