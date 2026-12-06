"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Landmark,
  MoreVertical,
  RefreshCw,
  EyeOff,
  Layers3,
  Unlink,
  Plus,
  AlertCircle,
  Loader2,
  CheckCircle2,
  X,
  CreditCard,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { LinkedAccount } from "@/lib/types/settings";
import { useToast } from "@/components/settings/Toast";

export default function LinkedAccountsPage() {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active dropdown
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Syncing state
  const [syncingId, setSyncingId] = useState<string | null>(null);

  // Disconnect Modal
  const [accountToDisconnect, setAccountToDisconnect] = useState<LinkedAccount | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const fetchAccounts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await settingsService.getLinkedAccounts();
      setAccounts(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load linked accounts.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSyncAccount = async (id: string, name: string) => {
    setActiveMenuId(null);
    setSyncingId(id);
    try {
      await settingsService.syncAccount(id);
      showToast(`${name} synchronized successfully`, "success");
      await fetchAccounts();
    } catch (err: unknown) {
      showToast(`Failed to sync ${name}. Please try again.`, "error");
    } finally {
      setSyncingId(null);
    }
  };

  const handleDisconnectConfirm = async () => {
    if (!accountToDisconnect) return;
    setIsDisconnecting(true);
    try {
      await settingsService.disconnectAccount(accountToDisconnect.id);
      setAccounts((prev) => prev.filter((a) => a.id !== accountToDisconnect.id));
      showToast(`${accountToDisconnect.institutionName} disconnected`, "success");
      setAccountToDisconnect(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to disconnect account";
      showToast(msg, "error");
    } finally {
      setIsDisconnecting(false);
    }
  };

  const formatLastSynced = (dateStr?: string) => {
    if (!dateStr) return "Just now";
    try {
      const date = new Date(dateStr);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins} minutes ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} hours ago`;
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Explanation */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Connected Financial Accounts
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Accounts securely linked to Paywatch for recurring charge detection and balance checks.
          </p>
        </div>
        <Link
          href="/onboarding"
          className="pw-button-primary shrink-0 text-xs inline-flex items-center gap-1.5"
        >
          <Plus size={14} strokeWidth={2} aria-hidden="true" />
          <span>Connect account</span>
        </Link>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-4" aria-busy="true" aria-label="Loading connected accounts">
          {[1, 2].map((i) => (
            <div key={i} className="pw-card p-5 flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-5 w-44 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
                <div className="h-3.5 w-32 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
              </div>
              <div className="h-8 w-20 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="pw-card p-8 text-center space-y-4 border-red-200 dark:border-red-900/40">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500">
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Unable to load linked accounts
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto">
              {error}
            </p>
          </div>
          <button
            onClick={fetchAccounts}
            className="pw-button-secondary text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw size={13} />
            <span>Try again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && accounts.length === 0 && (
        <div className="pw-card p-10 text-center space-y-4">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--text-muted)]">
            <Landmark size={24} strokeWidth={1.8} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              No connected accounts
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto leading-relaxed">
              Connect your first financial account to automatically identify recurring payments, upcoming renewals, and detect subscription price hikes.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/onboarding"
              className="pw-button-primary text-xs inline-flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={2} />
              <span>Connect your first account</span>
            </Link>
          </div>
        </div>
      )}

      {/* Accounts List */}
      {!isLoading && !error && accounts.length > 0 && (
        <div className="space-y-3.5">
          {accounts.map((acc) => {
            const isSyncing = syncingId === acc.id;
            const isMenuOpen = activeMenuId === acc.id;

            return (
              <div
                key={acc.id}
                className="pw-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-[var(--text-muted)]/30"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {acc.accountType?.toLowerCase().includes("credit") ? (
                      <CreditCard size={20} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Landmark size={20} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {acc.institutionName}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Connected
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {acc.accountType} •••• {acc.mask}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Last synced {formatLastSynced(acc.lastSyncedAt)}
                    </p>
                  </div>
                </div>

                {/* Actions & Menu */}
                <div className="relative flex items-center justify-end gap-2 shrink-0">
                  <button
                    onClick={() => handleSyncAccount(acc.id, acc.institutionName)}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition"
                    title="Synchronize transactions"
                  >
                    <RefreshCw
                      size={13}
                      className={isSyncing ? "animate-spin text-blue-600" : ""}
                    />
                    <span>{isSyncing ? "Syncing..." : "Sync"}</span>
                  </button>

                  {/* 3-dot trigger */}
                  <div className="relative" ref={isMenuOpen ? menuRef : undefined}>
                    <button
                      onClick={() => setActiveMenuId(isMenuOpen ? null : acc.id)}
                      className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition"
                      aria-label="Account actions menu"
                      aria-expanded={isMenuOpen}
                    >
                      <MoreVertical size={16} strokeWidth={1.8} />
                    </button>

                    {/* Popover Dropdown */}
                    {isMenuOpen && (
                      <div className="absolute right-0 top-10 z-30 w-52 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-100">
                        <button
                          onClick={() => handleSyncAccount(acc.id, acc.institutionName)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition"
                        >
                          <RefreshCw size={14} strokeWidth={1.8} />
                          <span>Refresh data</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveMenuId(null);
                            showToast("Account hidden from dashboard views", "info");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition"
                        >
                          <EyeOff size={14} strokeWidth={1.8} />
                          <span>Hide from tracking</span>
                        </button>

                        <Link
                          href="/settings/connected-data"
                          onClick={() => setActiveMenuId(null)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition"
                        >
                          <Layers3 size={14} strokeWidth={1.8} />
                          <span>Manage permissions</span>
                        </Link>

                        <div className="my-1 border-t border-[var(--border)]" />

                        <button
                          onClick={() => {
                            setActiveMenuId(null);
                            setAccountToDisconnect(acc);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                        >
                          <Unlink size={14} strokeWidth={1.8} />
                          <span>Disconnect account</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Disconnect Account Confirmation Dialog */}
      {accountToDisconnect && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="disconnect-modal-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setAccountToDisconnect(null)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="disconnect-modal-title" className="text-sm font-bold text-[var(--text-primary)]">
                Disconnect {accountToDisconnect.institutionName}?
              </h3>
              <button
                type="button"
                onClick={() => setAccountToDisconnect(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Disconnecting this account will stop Paywatch from receiving new financial data from this connection.
            </p>
            <p className="text-xs font-semibold text-[var(--text-primary)] bg-[var(--surface-secondary)] p-3 rounded-xl border border-[var(--border)]">
              Existing subscription records will NOT automatically be deleted.
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAccountToDisconnect(null)}
                disabled={isDisconnecting}
                className="pw-button-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDisconnectConfirm}
                disabled={isDisconnecting}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {isDisconnecting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : null}
                <span>Disconnect</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
