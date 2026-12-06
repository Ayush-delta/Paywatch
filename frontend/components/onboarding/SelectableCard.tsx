"use client";

import React from "react";
import { Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SelectableCardProps {
  id?: string;
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
  multiSelect?: boolean;
}

export default function SelectableCard({
  id,
  selected,
  onSelect,
  title,
  description,
  icon,
  badge,
  multiSelect = false,
}: SelectableCardProps) {
  const Icon = icon;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      id={id}
      role={multiSelect ? "checkbox" : "radio"}
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className={`group relative flex min-h-[58px] cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
        selected
          ? "border-[var(--primary)] bg-[var(--surface-secondary)] shadow-sm"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--text-muted)]/40 hover:bg-[var(--surface-secondary)]/50"
      }`}
    >
      <div className="flex items-center gap-3.5 pr-2">
        {Icon && (
          <div
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg transition-colors ${
              selected
                ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                : "bg-[var(--surface-secondary)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          </div>
        )}

        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </p>
            {badge && (
              <span className="rounded-full bg-[var(--primary)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Check Indicator */}
      <div
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all ${
          selected
            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
            : "border-[var(--border)] bg-transparent text-transparent group-hover:border-[var(--text-muted)]"
        }`}
      >
        <Check size={12} strokeWidth={3} className={selected ? "opacity-100" : "opacity-0"} />
      </div>
    </div>
  );
}
