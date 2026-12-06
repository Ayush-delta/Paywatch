"use client";

import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner } from "@/components/ui";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type?: string;
  readAt?: string | null;
  createdAt: string;
}

export default function Notifications() {
  const [data, setData] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    apiClient
      .get("/notifications")
      .then((r) => setData(r.data.data || []))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const read = async (id: string) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setData((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, readAt: new Date().toISOString() } : n
        )
      );
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Alerts"
        title="Notifications"
        description="Renewal reminders and account activity from Paywatch."
      />

      {loading ? (
        <div className="grid min-h-40 place-items-center">
          <Spinner />
        </div>
      ) : !data.length ? (
        <Empty
          title="You're all caught up"
          description="Upcoming renewal alerts will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          {data.map((n) => (
            <div
              key={n.id}
              className={`flex gap-4 border-b border-slate-100 p-5 last:border-0 ${
                !n.readAt ? "bg-indigo-50/30" : ""
              }`}
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Bell size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{n.title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{n.message}</p>
                <p className="mt-2 text-[10px] text-slate-400">
                  {new Date(n.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              {!n.readAt && (
                <button
                  onClick={() => read(n.id)}
                  title="Mark as read"
                  className="self-start rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <Check size={16} />
                </button>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
