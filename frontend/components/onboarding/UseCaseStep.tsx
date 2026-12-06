"use client";

import React from "react";
import SelectableCard from "./SelectableCard";
import { UseCase } from "@/lib/types/onboarding";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Clock,
  Bell,
  Search,
  TrendingUp,
  PiggyBank,
  FolderArchive,
} from "lucide-react";

interface UseCaseStepProps {
  selectedCases: UseCase[];
  onToggle: (useCase: UseCase) => void;
}

interface UseCaseOption {
  id: UseCase;
  title: string;
  description: string;
  icon: LucideIcon;
}

const USE_CASES: UseCaseOption[] = [
  {
    id: "subscription_tracking",
    title: "Track my subscriptions",
    description: "Keep all active services, billing cycles, and costs in one place",
    icon: BarChart3,
  },
  {
    id: "recurring_payment_tracking",
    title: "Keep an eye on recurring payments",
    description: "Monitor regular debit cycles and avoid cashflow surprises",
    icon: Clock,
  },
  {
    id: "renewal_tracking",
    title: "Avoid unexpected renewals",
    description: "Get smart advance notices before auto-charge deadlines",
    icon: Bell,
  },
  {
    id: "forgotten_subscription_detection",
    title: "Find subscriptions I've forgotten about",
    description: "Uncover dormant accounts and free trials turning paid",
    icon: Search,
  },
  {
    id: "spending_understanding",
    title: "Understand my monthly spending",
    description: "See clear category breakdowns and annual projections",
    icon: TrendingUp,
  },
  {
    id: "savings",
    title: "Find ways to save money",
    description: "Identify redundant tools and negotiate better rates",
    icon: PiggyBank,
  },
  {
    id: "financial_organization",
    title: "Organize my financial accounts",
    description: "Group payment channels and keep clean financial records",
    icon: FolderArchive,
  },
];

export default function UseCaseStep({
  selectedCases,
  onToggle,
}: UseCaseStepProps) {
  return (
    <div className="space-y-4">
      {/* Selected Counter Badge */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Areas of interest
        </span>
        <span className="rounded-full bg-[var(--primary)]/10 px-2.5 py-0.5 text-xs font-bold text-[var(--primary)]">
          Selected: {selectedCases.length}
        </span>
      </div>

      {/* Options List */}
      <div
        className="space-y-2.5"
        role="group"
        aria-label="What brought you to Paywatch?"
      >
        {USE_CASES.map((item) => (
          <SelectableCard
            key={item.id}
            id={`usecase-${item.id}`}
            selected={selectedCases.includes(item.id)}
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
