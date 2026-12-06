"use client";

import { useEffect, useState } from "react";
import { CreditCard, Plus, ShieldCheck, Trash2, Star } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, SectionTitle, Empty, Spinner } from "@/components/ui";

export default function PaymentMethods() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    brand: "Visa",
    last4: "",
    expiryMonth: "",
    expiryYear: "",
  });
  const [show, setShow] = useState(false);

  const load = () =>
    apiClient
      .get("/payment-methods")
      .then((r) => setData(r.data.data || []))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const add = async (e: any) => {
    e.preventDefault();
    await apiClient.post("/payment-methods", {
      ...form,
      expiryMonth: Number(form.expiryMonth),
      expiryYear: Number(form.expiryYear),
    });
    setShow(false);
    setForm({ brand: "Visa", last4: "", expiryMonth: "", expiryYear: "" });
    load();
  };

  const remove = async (id: string) => {
    if (confirm("Remove this payment method?")) {
      await apiClient.delete(`/payment-methods/${id}`);
      load();
    }
  };

  const makeDefault = async (id: string) => {
    await apiClient.put(`/payment-methods/${id}/default`);
    load();
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Payment security"
        title="Payment methods"
        description="Only tokenized payment references belong in Paywatch."
        action={
          <button
            onClick={() => setShow(!show)}
            className="pw-button pw-button-primary"
          >
            <Plus size={15} />
            Add method
          </button>
        }
      />

      {show && (
        <Card className="p-5">
          <form onSubmit={add} className="grid gap-3 sm:grid-cols-4">
            <input
              required
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="pw-input"
              placeholder="Brand"
            />
            <input
              required
              maxLength={4}
              pattern="[0-9]{4}"
              value={form.last4}
              onChange={(e) => setForm({ ...form, last4: e.target.value })}
              className="pw-input"
              placeholder="Last 4"
            />
            <input
              required
              type="number"
              min={1}
              max={12}
              value={form.expiryMonth}
              onChange={(e) =>
                setForm({ ...form, expiryMonth: e.target.value })
              }
              className="pw-input"
              placeholder="Month"
            />
            <div className="flex gap-2">
              <input
                required
                type="number"
                value={form.expiryYear}
                onChange={(e) =>
                  setForm({ ...form, expiryYear: e.target.value })
                }
                className="pw-input"
                placeholder="Year"
              />
              <button className="pw-button pw-button-primary">Save</button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="grid min-h-40 place-items-center">
          <Spinner />
        </div>
      ) : data.length === 0 ? (
        <Empty
          title="No payment methods"
          description="Add a tokenized card reference when your payment provider is connected."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((pm) => (
            <Card key={pm.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white">
                    <CreditCard size={19} />
                  </div>
                  <div>
                    <p className="font-bold">
                      {pm.brand} ending {pm.last4}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Expires {String(pm.expiryMonth).padStart(2, "0")}/
                      {pm.expiryYear}
                    </p>
                  </div>
                </div>
                {pm.isDefault && (
                  <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-600">
                    DEFAULT
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  Tokenized reference
                </span>
                <div className="flex gap-3">
                  {!pm.isDefault && (
                    <button
                      onClick={() => makeDefault(pm.id)}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                    >
                      <Star size={12} className="mr-1 inline" />
                      Default
                    </button>
                  )}
                  <button
                    onClick={() => remove(pm.id)}
                    className="text-[11px] font-bold text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={12} className="mr-1 inline" />
                    Remove
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
