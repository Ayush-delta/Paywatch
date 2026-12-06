"use client";

import React from "react";
import SelectableCard from "./SelectableCard";
import { PaymentPreference } from "@/lib/types/onboarding";
import {
  ShieldCheck,
  CreditCard,
  WalletCards,
  Landmark,
  Smartphone,
  Layers3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface PaymentStepProps {
  selectedPreferences: PaymentPreference[];
  onToggle: (pref: PaymentPreference) => void;
}

interface PaymentPreferenceOption {
  id: PaymentPreference;
  title: string;
  description: string;
  icon: LucideIcon;
}

const PREFERENCES: PaymentPreferenceOption[] = [
  {
    id: "credit_card",
    title: "Credit card",
    description: "Visa, Mastercard, RuPay, Amex for rewards & autopay",
    icon: CreditCard,
  },
  {
    id: "debit_card",
    title: "Debit card",
    description: "Direct bank debit card linked to checking account",
    icon: WalletCards,
  },
  {
    id: "bank_account",
    title: "Bank account",
    description: "Direct bank mandate (e-NACH, standing instructions)",
    icon: Landmark,
  },
  {
    id: "upi",
    title: "UPI Autopay",
    description: "GPay, PhonePe, Paytm, or BHIM recurring mandates",
    icon: Smartphone,
  },
  {
    id: "multiple",
    title: "Multiple payment methods",
    description: "Spread across different cards, wallets, and accounts",
    icon: Layers3,
  },
];

export default function PaymentStep({
  selectedPreferences,
  onToggle,
}: PaymentStepProps) {
  return (
    <div className="space-y-4">
      {/* Informational Guidance Notice */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 flex items-start gap-3">
        <ShieldCheck size={16} className="text-emerald-500 shrink-0 mt-0.5" />
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          This question is informational to help configure payment labels and reminders. We will never ask for card numbers, CVVs, or bank passwords.
        </p>
      </div>

      {/* Options List */}
      <div
        className="space-y-2.5"
        role="group"
        aria-label="How do you usually pay for subscriptions?"
      >
        {PREFERENCES.map((item) => (
          <SelectableCard
            key={item.id}
            id={`paypref-${item.id}`}
            selected={selectedPreferences.includes(item.id)}
            onSelect={() => onToggle(item.id)}
            title={item.title}
            description={item.description}
            icon={item.icon}
            multiSelect={true}
          />
        ))}
      </div>
    </div>
  );
}

export { PaymentStep as PaymentPreferencesStep };
