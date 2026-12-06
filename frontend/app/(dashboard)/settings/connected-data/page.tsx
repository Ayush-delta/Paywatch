"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Layers3,
  RefreshCw,
  Landmark,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Wallet,
  CalendarClock,
  Sparkles,
  AlertCircle,
  X,
  Info,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { ConnectedDataSummary, DataPermission } from "@/lib/types/settings";
import { useToast } from "@/components/settings/Toast";

export default function ConnectedDataPage() {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<ConnectedDataSummary | null>(null);
  const [permissions, setPermissions] = useState<DataPermission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManagePermissionsModal, setShowManagePermissionsModal] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sumData, permData] = await Promise.all([
        settingsService.getConnectedDataSummary(),
        settingsService.getDataPermissions(),
      ]);
      setSummary(sumData);
      setPermissions(permData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load connected data overview.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefreshData = async () => {
    setIsSyncing(true);
    try {
      // Trigger sync for connected accounts
      if (summary?.accounts && summary.accounts.length > 0) {
        await Promise.all(
          summary.accounts.map((acc) => settingsService.syncAccount(acc.id))
        );
      }
      const updated = await settingsService.getConnectedDataSummary();
      setSummary(updated);
      showToast("Financial data synchronized successfully", "success");
    } catch (err: unknown) {
      showToast("Sync failed. Please try again.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const formatSyncTime = (dateStr?: string) => {
    if (!dateStr) return "Not synced yet";
    try {
      const d = new Date(dateStr);
      return `Today, ${d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })}`;
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header explanation */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Connected Data Control
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Understand exactly what financial data Paywatch accesses, how it is used, and manage scopes.
          </p>
        </div>
        <button
          onClick={handleRefreshData}
          disabled={isSyncing || isLoading}
          className="pw-button-secondary text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw
            size={13}
            className={isSyncing ? "animate-spin text-blue-600" : ""}
          />
          <span>{isSyncing ? "Syncing..." : "Refresh data"}</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-6" aria-busy="true" aria-label="Loading connected data summary">
          <div className="pw-card p-6 space-y-4">
            <div className="h-6 w-48 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
              ))}
            </div>
          </div>
          <div className="pw-card p-6 space-y-3">
            <div className="h-5 w-36 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
            <div className="h-14 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
          </div>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <div className="pw-card p-8 text-center space-y-4 border-red-200 dark:border-red-900/40">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500">
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Unable to load connected data details
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">{error}</p>
          </div>
          <button
            onClick={loadData}
            className="pw-button-secondary text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw size={13} />
            <span>Try again</span>
          </button>
        </div>
      )}

      {!isLoading && !error && summary && (
        <>
          {/* Overview Card */}
          <div className="pw-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Landmark size={20} strokeWidth={1.8} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Active Financial Connections
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {summary.connectedAccounts} connected {summary.connectedAccounts === 1 ? "account" : "accounts"}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] font-medium text-[var(--text-muted)] block">
                  Last synchronized
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {formatSyncTime(summary.lastSyncedAt)}
                </span>
              </div>
            </div>

            {/* List of active account institutions */}
            {summary.accounts && summary.accounts.length > 0 ? (
              <div className="flex flex-wrap gap-2.5">
                {summary.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{(acc.institutionName || acc.name || "Connected Account")} •••• {acc.mask}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                No accounts currently connected. Connect an account to start tracking recurring charges.
              </p>
            )}
          </div>

          {/* Aggregated Data Statistics */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              Data Ingestion Overview
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="pw-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <FileSpreadsheet size={16} strokeWidth={1.8} />
                  <span className="text-xs font-semibold">Transactions</span>
                </div>
                <p className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {summary.transactionCount.toLocaleString()}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Analyzed for recurring patterns
                </p>
              </div>

              <div className="pw-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <Wallet size={16} strokeWidth={1.8} />
                  <span className="text-xs font-semibold">Account balances</span>
                </div>
                <p className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {summary.connectedAccounts}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Monitored balances
                </p>
              </div>

              <div className="pw-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <Sparkles size={16} strokeWidth={1.8} />
                  <span className="text-xs font-semibold">Subscriptions</span>
                </div>
                <p className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {summary.subscriptionCount}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Active recurring items
                </p>
              </div>

              <div className="pw-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <CalendarClock size={16} strokeWidth={1.8} />
                  <span className="text-xs font-semibold">Upcoming charges</span>
                </div>
                <p className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {summary.upcomingPaymentCount}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Scheduled renewals
                </p>
              </div>
            </div>
          </div>

          {/* Permissions & Scopes */}
          <div className="pw-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Granted Data Permissions
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Specific access rights currently utilized by Paywatch features.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowManagePermissionsModal(true)}
                className="pw-button-secondary text-xs"
              >
                Manage permissions
              </button>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {permissions.map((perm) => (
                <div key={perm.id} className="py-3.5 flex items-start gap-3">
                  <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        {perm.name}
                      </p>
                      {perm.status === "ACTIVE" && (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      {perm.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
              <Link
                href="/settings/linked-accounts"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Manage connected institutions</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Data Minimization Notice */}
          <div className="pw-card bg-blue-50/20 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/40 p-5 flex items-start gap-3.5">
            <ShieldCheck size={20} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                Data Minimization Commitment
              </h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Paywatch accesses only the data required to calculate your recurring subscriptions and alert you to renewal charges. We do not store banking credentials or sell personal financial data. You may disconnect any linked account at any time.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Permissions Management Modal */}
      {showManagePermissionsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="permissions-modal-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowManagePermissionsModal(false)}
        >
          <div className="pw-card max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="permissions-modal-title" className="text-sm font-bold text-[var(--text-primary)]">
                Manage Data Permissions
              </h3>
              <button
                type="button"
                onClick={() => setShowManagePermissionsModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Permissions are governed by your connected financial institutions. To revoke access to specific feeds (such as transaction history or balance queries), you can disconnect or reconfigure the respective connection.
              </p>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <Info size={14} className="text-blue-600" />
                  <span>Granular scope control</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Disabling transaction reading will prevent Paywatch from auto-detecting price fluctuations and new recurring renewals.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setShowManagePermissionsModal(false)}
                className="pw-button-secondary text-xs"
              >
                Close
              </button>
              <Link
                href="/settings/linked-accounts"
                onClick={() => setShowManagePermissionsModal(false)}
                className="pw-button-primary text-xs"
              >
                Go to Linked Accounts
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
