"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner } from "@/components/ui";
import { PremiumFeatureGuard } from "@/components/billing/PremiumFeatureGuard";

interface ScheduledRenewal {
  id: string;
  name: string;
  category: string;
  frequency: string;
  priceCents: number;
  currency: string;
  renewalDate: string;
}

const money = (c: number, cur = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: cur,
    maximumFractionDigits: 0,
  }).format(c / 100);

function CalendarContent() {
  const [data, setData] = useState<ScheduledRenewal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/subscriptions/upcoming-renewals", { params: { days: 60 } })
      .then((r) => setData(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const groups = data.reduce((acc, sub) => {
    const key = new Date(sub.renewalDate).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(sub);
    return acc;
  }, {} as Record<string, ScheduledRenewal[]>);

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Renewal calendar"
        title="Upcoming"
        description="A simple timeline of what is scheduled to renew over the next 60 days."
      />

      <Card className="p-5">
        <div className="flex items-center gap-3 rounded-xl bg-indigo-50 p-4">
          <CalendarDays size={20} className="text-indigo-600 shrink-0" />
          <p className="text-xs font-semibold text-indigo-800">
            Plan ahead: these are tracked renewal dates, not guaranteed payment outcomes.
          </p>
        </div>
      </Card>

      {loading ? (
        <div className="grid min-h-40 place-items-center">
          <Spinner />
        </div>
      ) : !data.length ? (
        <Empty
          title="Nothing scheduled"
          description="Your next renewal dates will appear here."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(groups).map(([day, items]) => (
            <Card key={day} className="p-5">
              <p className="text-xs font-extrabold text-slate-900">{day}</p>
              <div className="mt-4 space-y-3">
                {items.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between border-t border-slate-100 pt-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800">{s.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {s.category} · {s.frequency}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">
                      {money(s.priceCents, s.currency)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <PremiumFeatureGuard featureKey="UPCOMING_CALENDAR">
      <CalendarContent />
    </PremiumFeatureGuard>
  );
}
