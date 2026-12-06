"use client";

import React from "react";
import SelectableCard from "./SelectableCard";
import { PrimaryGoal } from "@/lib/types/onboarding";
import type { LucideIcon } from "lucide-react";
import {
  Target,
  TrendingDown,
  BellRing,
  Search,
  Compass,
} from "lucide-react";

interface GoalStepProps {
  value?: PrimaryGoal;
  onChange: (goal: PrimaryGoal) => void;
}

interface GoalOption {
  id: PrimaryGoal;
  title: string;
  description: string;
  icon: LucideIcon;
}

const GOALS: GoalOption[] = [
  {
    id: "understand_spending",
    title: "Know exactly what I'm paying for",
    description: "Get full clarity on every active service, charge date, and cost",
    icon: Target,
  },
  {
    id: "reduce_recurring_spending",
    title: "Reduce my recurring spending",
    description: "Find unused services, price creeps, and trim unnecessary monthly bills",
    icon: TrendingDown,
  },
  {
    id: "never_miss_renewals",
    title: "Never miss a renewal",
    description: "Stay ahead of payment dates with timely alerts before auto-debits",
    icon: BellRing,
  },
  {
    id: "find_forgotten_subscriptions",
    title: "Find forgotten subscriptions",
    description: "Detect hidden charges, free trials that rolled over, and duplicate apps",
    icon: Search,
  },
  {
    id: "financial_visibility",
    title: "Get a clearer picture of my finances",
    description: "Understand recurring cash flow as part of my total monthly budget",
    icon: Compass,
  },
];

export default function GoalStep({ value, onChange }: GoalStepProps) {
  return (
    <div
      className="space-y-3"
      role="radiogroup"
      aria-label="What is your #1 goal with Paywatch?"
    >
      {GOALS.map((item) => (
        <SelectableCard
          key={item.id}
          id={`goal-${item.id}`}
          selected={value === item.id}
          onSelect={() => onChange(item.id)}
          title={item.title}
          description={item.description}
          icon={item.icon}
          multiSelect={false}
        />
      ))}
    </div>
  );
}
