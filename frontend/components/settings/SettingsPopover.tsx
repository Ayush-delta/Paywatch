"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  UserRound,
  Landmark,
  Bell,
  ShieldCheck,
  CreditCard,
  LockKeyhole,
  FileText,
  HelpCircle as CircleHelp,
  LogOut,
} from "lucide-react";
import { User } from "@/store/useAuthStore";

interface SettingsPopoverProps {
  user: User | null;
  onSignOut: () => void;
}

export default function SettingsPopover({ user, onSignOut }: SettingsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close when pathname changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Handle outside click & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const navItemsTop = [
    { href: "/settings/profile", label: "Profile", icon: UserRound },
    { href: "/settings/linked-accounts", label: "Linked accounts", icon: Landmark },
    { href: "/settings/notifications", label: "Notifications", icon: Bell },
    { href: "/settings/security", label: "Security", icon: ShieldCheck },
    { href: "/settings/billing", label: "Billing", icon: CreditCard },
  ];

  const navItemsMiddle = [
    { href: "/settings/privacy", label: "Privacy", icon: LockKeyhole },
    { href: "/settings/terms", label: "Terms of Service", icon: FileText },
    { href: "/settings/support", label: "Help & support", icon: CircleHelp },
  ];

  return (
    <div className="relative inline-block" ref={popoverRef}>
      {/* Settings / Gear Button */}
      <button
        type="button"
        id="settings-menu-button"
        aria-label="Settings"
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`grid h-9 w-9 place-items-center rounded-xl border transition ${
          isOpen
            ? "border-[#3657d6] bg-[#eef2ff] text-[#3657d6]"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <Settings size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          role="menu"
          aria-labelledby="settings-menu-button"
          className="absolute right-0 top-full mt-2 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {/* User Header */}
          <div className="px-3 py-2.5 border-b border-slate-100">
            <p className="truncate text-xs font-bold text-slate-900">
              {user?.name || "Account"}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {user?.email || "demo@paywatch.local"}
            </p>
          </div>

          {/* Section 1: Core Settings */}
          <div className="py-1">
            {navItemsTop.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#eef2ff] text-[#3657d6]"
                      : "text-black hover:bg-slate-50 hover:text-black"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="my-1 border-t border-slate-100" />

          {/* Section 2: Policies & Support */}
          <div className="py-1">
            {navItemsMiddle.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#eef2ff] text-[#3657d6]"
                      : "text-black hover:bg-slate-50 hover:text-black"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="my-1 border-t border-slate-100" />

          {/* Section 3: Sign out */}
          <div className="p-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onSignOut();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
