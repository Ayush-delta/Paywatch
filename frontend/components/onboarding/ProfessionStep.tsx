"use client";

import React from "react";
import SelectableCard from "./SelectableCard";
import { Profession } from "@/lib/types/onboarding";
import type { LucideIcon } from "lucide-react";
import {
  GraduationCap,
  Briefcase as BriefcaseBusiness,
  Laptop,
  Building2,
  Scale,
  Sparkles,
} from "lucide-react";

interface ProfessionStepProps {
  value?: Profession;
  onChange: (profession: Profession) => void;
}

interface ProfessionOption {
  id: Profession;
  title: string;
  description: string;
  icon: LucideIcon;
}

const PROFESSIONS: ProfessionOption[] = [
  {
    id: "student",
    title: "Student",
    description: "Currently studying & managing student discounts",
    icon: GraduationCap,
  },
  {
    id: "employee",
    title: "Employee",
    description: "Working at a company with personal & work subscriptions",
    icon: BriefcaseBusiness,
  },
  {
    id: "freelancer",
    title: "Freelancer",
    description: "Self-employed, contractor, or creative specialist",
    icon: Laptop,
  },
  {
    id: "business_owner",
    title: "Business owner",
    description: "Managing tools and recurring software for a company",
    icon: Building2,
  },
  {
    id: "professional",
    title: "Professional",
    description: "Consultant, legal, medical, or specialized practice",
    icon: Scale,
  },
  {
    id: "other",
    title: "Other",
    description: "Something else tailored to personal finance needs",
    icon: Sparkles,
  },
];

export default function ProfessionStep({
  value,
  onChange,
}: ProfessionStepProps) {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="What best describes you?">
      {PROFESSIONS.map((item) => (
        <SelectableCard
          key={item.id}
          id={`profession-${item.id}`}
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
