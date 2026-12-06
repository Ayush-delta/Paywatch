"use client";

import { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return <div className={`pw-card ${className}`}>{children}</div>;
}

export interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
}: SectionTitleProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="pw-eyebrow">{eyebrow}</p>}
        <h1 className="pw-title">{title}</h1>
        {description && <p className="pw-subtitle">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner() {
  return <Loader2 className="h-4 w-4 animate-spin" />;
}

export interface EmptyProps {
  title: string;
  description: string;
}

export function Empty({ title, description }: EmptyProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

export interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = status.toLowerCase();
  const variantClass =
    s === "active" || s === "paid"
      ? "status-success"
      : s === "past_due" || s === "pending"
      ? "status-warning"
      : s === "paused"
      ? "status-neutral"
      : "status-danger";

  return (
    <span className={`status-badge ${variantClass}`}>
      {status.replace("_", " ")}
    </span>
  );
}
