"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LockKeyhole,
  Download,
  Trash2,
  Unlink,
  FileCheck,
  ShieldAlert,
  Loader2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  X,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { useToast } from "@/components/settings/Toast";

export default function PrivacyPage() {
  const { showToast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Delete Confirmation Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleExportData = async () => {
    setIsExporting(true);
    setExportNotice(null);
    try {
      await settingsService.exportUserData();
      setExportNotice("Your complete personal data archive has been generated and downloaded to your computer.");
      showToast("Data export downloaded successfully", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Data export is not available yet.";
      setExportNotice(msg);
      showToast(msg, "info");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm");
      return;
    }
    setDeleteError("");
    setIsDeleting(true);
    try {
      await settingsService.requestAccountDeletion();
      showToast("Account deletion request submitted", "info");
      setShowDeleteModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Account deletion is not available right now.";
      setDeleteError(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Privacy & Data Protection
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Review how your personal and financial information is processed, download an archive, or exercise your privacy rights.
        </p>
      </div>

      {/* Your Data Disclosures */}
      <div className="pw-card p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            How Paywatch Handles Your Data
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Transparent disclosure of data categories and usage scopes.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">
              Connected Financial Data
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Account names, masked identifiers (last 4 digits), and institution metadata. Bank credentials and full account numbers are never received or stored on Paywatch servers.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">
              Transaction Information
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Historical ledger entries used exclusively to compute recurring payment patterns, identify billing frequency, and alert you prior to auto-debits.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">
              Subscription Records
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Merchant names, category tags, billing cycle dates, and cost trends created to power your personal dashboard and alerts.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[var(--text-primary)]">
              Zero Data Monetization
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Paywatch does not sell, rent, or trade your personal financial data to third-party ad networks or credit scoring bureaus.
            </p>
          </div>
        </div>
      </div>

      {/* Privacy Controls */}
      <div className="pw-card p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Privacy Rights & Controls
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Exercise control over your data stored with Paywatch.
          </p>
        </div>

        {exportNotice && (
          <div className="rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 p-3.5 text-xs text-[var(--text-primary)] flex items-start gap-2.5">
            <AlertCircle size={16} className="text-blue-600 shrink-0 mt-0.5" />
            <p>{exportNotice}</p>
          </div>
        )}

        <div className="divide-y divide-[var(--border)]">
          {/* Download Data */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <Download size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Download my data archive
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Export an archive containing your profile, subscriptions, transactions, and metadata. Sensitive security secrets and password hashes are never included.
                </p>
              </div>
            </div>
            <button
              onClick={handleExportData}
              disabled={isExporting}
              className="pw-button-secondary text-xs shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5"
            >
              {isExporting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Download size={13} />
              )}
              <span>Download data</span>
            </button>
          </div>

          {/* Request Data Correction */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <FileCheck size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Request data correction
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  If any record, transaction categorization, or profile details are inaccurate, you can submit an adjustment request or reach support.
                </p>
              </div>
            </div>
            <Link
              href="/settings/support"
              className="pw-button-secondary text-xs shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5"
            >
              <span>Contact support</span>
            </Link>
          </div>

          {/* Disconnect financial accounts */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <Unlink size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Disconnect financial institutions
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Revoke institution access immediately. Paywatch will stop retrieving transaction feeds from unlinked accounts.
                </p>
              </div>
            </div>
            <Link
              href="/settings/linked-accounts"
              className="pw-button-secondary text-xs shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5"
            >
              <span>Manage connections</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pw-card border-red-200 dark:border-red-900/40 p-6 space-y-3 bg-red-50/20 dark:bg-red-950/10">
        <div className="flex items-center gap-2" style={{ color: "#ff0000" }}>
          <ShieldAlert size={18} strokeWidth={2} style={{ color: "#ff0000" }} aria-hidden="true" />
          <h3 className="text-sm font-bold" style={{ color: "#ff0000" }}>Danger Zone: Delete All Personal Data</h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Request permanent erasure of your Paywatch account and associated records in accordance with digital personal data protection regulations.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setDeleteStep(1);
              setDeleteConfirmText("");
              setDeleteError("");
              setShowDeleteModal(true);
            }}
            style={{ color: "#ff0000", borderColor: "#ff0000" }}
            className="rounded-xl border-2 bg-white dark:bg-transparent px-4 py-2 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition shadow-sm"
          >
            Delete Paywatch account
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-privacy-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowDeleteModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="delete-privacy-title" className="text-sm font-bold" style={{ color: "#ff0000" }}>
                Delete Account & Data
              </h3>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            {deleteError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3 text-xs" style={{ color: "#ff0000" }}>
                {deleteError}
              </div>
            )}

            {deleteStep === 1 ? (
              <div className="space-y-4">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Are you sure you want to delete your account? This action may permanently remove your Paywatch data, recurring subscription history, and disconnected institutions.
                </p>
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="pw-button-secondary text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteStep(2)}
                    style={{ backgroundColor: "#ff0000" }}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition"
                  >
                    Continue
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[var(--text-secondary)]">
                  To confirm permanent erasure, please type <strong className="text-[var(--text-primary)]">DELETE</strong> below:
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="pw-input tracking-widest font-mono text-center uppercase"
                  autoFocus
                />
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="pw-button-secondary text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== "DELETE" || isDeleting}
                    style={{ backgroundColor: "#ff0000" }}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition disabled:opacity-40"
                  >
                    {isDeleting ? (
                      <Loader2 size={14} className="animate-spin inline mr-1" />
                    ) : null}
                    Confirm Deletion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
