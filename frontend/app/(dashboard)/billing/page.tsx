"use client";

import { useEffect, useState } from "react";
import { Download, Receipt } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner, StatusBadge } from "@/components/ui";

interface InvoiceItem {
  id: string;
  number: number;
  amountCents: number;
  currency?: string;
  status: string;
  createdAt: string;
  subscription?: {
    name: string;
    currency?: string;
  };
}

const money = (c: number, cur = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: cur,
    maximumFractionDigits: 0,
  }).format(c / 100);

export default function Billing() {
  const [data, setData] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/billing/invoices")
      .then((r) => setData(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const download = async (id: string) => {
    try {
      const r = await apiClient.get(`/billing/invoices/${id}/pdf`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `paywatch-invoice-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download invoice PDF", err);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Payments"
        title="Billing & invoices"
        description="Your Paywatch billing history and downloadable receipts."
      />

      {loading ? (
        <div className="grid min-h-48 place-items-center">
          <Spinner />
        </div>
      ) : data.length === 0 ? (
        <Empty
          title="No invoices yet"
          description="Invoices will appear here as recurring subscription billing events are processed."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="pw-table w-full">
              <thead>
                <tr>
                  <th className="text-left">Invoice</th>
                  <th className="text-left">Subscription</th>
                  <th className="text-left">Date</th>
                  <th className="text-left">Amount</th>
                  <th className="text-left">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((i) => (
                  <tr key={i.id}>
                    <td className="font-mono font-bold text-slate-900">
                      #{i.number}
                    </td>
                    <td>{i.subscription?.name || "Subscription"}</td>
                    <td>{new Date(i.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="font-bold text-slate-900">
                      {money(i.amountCents, i.currency || i.subscription?.currency)}
                    </td>
                    <td>
                      <StatusBadge status={i.status} />
                    </td>
                    <td>
                      <button
                        onClick={() => download(i.id)}
                        className="pw-button pw-button-secondary px-3 py-1.5"
                      >
                        <Download size={13} />
                        PDF
                      </button>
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
