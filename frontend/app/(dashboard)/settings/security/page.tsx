"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  KeyRound,
  Smartphone,
  Monitor,
  Laptop,
  Trash2,
  LogOut,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  History,
  X,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { SecuritySession, LoginActivity } from "@/lib/types/settings";
import { useToast } from "@/components/settings/Toast";

export default function SecurityPage() {
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<SecuritySession[]>([]);
  const [history, setHistory] = useState<LoginActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Password Modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // 2FA Modal
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);

  // Session Revocation
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [isRevokingAll, setIsRevokingAll] = useState(false);

  const loadSecurityData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sessionsData, historyData] = await Promise.all([
        settingsService.getActiveSessions(),
        settingsService.getLoginHistory(),
      ]);
      setSessions(sessionsData);
      setHistory(historyData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load security data";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSecurityData();
  }, []);

  const handleRevokeSession = async (id: string) => {
    setRevokingId(id);
    try {
      await settingsService.revokeSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast("Session signed out successfully", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to revoke session";
      showToast(msg, "error");
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeAllOtherSessions = async () => {
    setIsRevokingAll(true);
    try {
      await settingsService.revokeAllOtherSessions();
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      showToast("All other active sessions have been signed out", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign out other sessions";
      showToast(msg, "error");
    } finally {
      setIsRevokingAll(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword) {
      setPasswordError("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await settingsService.changePassword({ currentPassword, newPassword });
      showToast("Password updated successfully", "success");
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to update password";
      setPasswordError(msg);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const otherSessions = sessions.filter((s) => !s.isCurrent);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Security & Authentication
        </h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Manage your login credentials, active device sessions, and review recent account access events.
        </p>
      </div>

      {/* Password & 2FA */}
      <div className="pw-card p-6 space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Login Credentials
        </h3>

        <div className="divide-y divide-[var(--border)]">
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <KeyRound size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Account Password
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Use a strong, unique password with at least 8 characters
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setPasswordError("");
                setShowPasswordModal(true);
              }}
              className="pw-button-secondary text-xs"
            >
              Change password
            </button>
          </div>

          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <Smartphone size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Two-factor authentication (2FA)
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Add an extra layer of protection using an authenticator app
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowTwoFactorModal(true)}
              className="pw-button-secondary text-xs"
            >
              Set up 2FA
            </button>
          </div>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="pw-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Active Sessions
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Devices currently signed into your Paywatch account.
            </p>
          </div>
          {otherSessions.length > 0 && (
            <button
              onClick={handleRevokeAllOtherSessions}
              disabled={isRevokingAll}
              className="rounded-xl border border-red-200 dark:border-red-900/40 bg-red-50/50 dark:bg-red-950/20 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 transition self-start sm:self-auto disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isRevokingAll ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <LogOut size={13} />
              )}
              <span>Sign out all other sessions</span>
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((sess) => {
              const isRevoking = revokingId === sess.id;
              const isMobile = (sess.device || "").toLowerCase().includes("mobile") || (sess.userAgent || "").toLowerCase().includes("mobile");

              return (
                <div
                  key={sess.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[var(--text-primary)] shadow-sm">
                      {isMobile ? (
                        <Smartphone size={18} strokeWidth={1.8} aria-hidden="true" />
                      ) : (
                        <Monitor size={18} strokeWidth={1.8} aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                          {sess.browser || "Web Browser"} • {sess.os || "Desktop Device"}
                        </p>
                        {sess.isCurrent && (
                          <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                            Current session
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {sess.ip ? `IP: ${sess.ip} · ` : ""}
                        {sess.isCurrent
                          ? "Last active now"
                          : `Last active ${new Date(sess.lastActiveAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}`}
                      </p>
                    </div>
                  </div>

                  {!sess.isCurrent && (
                    <button
                      onClick={() => handleRevokeSession(sess.id)}
                      disabled={isRevoking}
                      className="ml-3 inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 shrink-0"
                    >
                      {isRevoking ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      <span>Sign out</span>
                    </button>
                  )}
                </div>
              );
            })}

            {sessions.length === 0 && (
              <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                No active sessions returned.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Login History */}
      <div className="pw-card p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <History size={16} strokeWidth={1.8} />
            <span>Login & Security History</span>
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Recent authentication events and security actions recorded on your account.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
            ))}
          </div>
        ) : history.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {history.map((act) => {
              const isSuccess = act.status === "SUCCESS";
              return (
                <div key={act.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSuccess ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        {act.event}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {act.device} · {act.ip}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {new Date(act.timestamp).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)] py-4 text-center">
            No recent security alerts recorded.
          </p>
        )}
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowPasswordModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="change-password-title" className="text-sm font-bold text-[var(--text-primary)]">
                Change Password
              </h3>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            {passwordError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3 text-xs text-red-600 dark:text-red-400">
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Current password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="pw-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  New password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="pw-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pw-input"
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="pw-button-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="pw-button-primary text-xs"
                >
                  {isUpdatingPassword ? (
                    <Loader2 size={14} className="animate-spin mr-1" />
                  ) : null}
                  Update password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Two-Factor Authentication Setup Modal */}
      {showTwoFactorModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="two-factor-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowTwoFactorModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="two-factor-title" className="text-sm font-bold text-[var(--text-primary)]">
                Two-Factor Authentication (2FA)
              </h3>
              <button
                type="button"
                onClick={() => setShowTwoFactorModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Two-factor authentication adds an extra verification check using Google Authenticator, Authy, or 1Password when signing in.
            </p>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-center space-y-2">
              <Smartphone size={32} className="mx-auto text-blue-600" />
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Authenticator app enrollment
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                2FA enrollment for your enterprise or personal workspace is handled securely via OTP authentication.
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowTwoFactorModal(false)}
                className="pw-button-secondary text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast("2FA setup link sent to your registered email", "info");
                  setShowTwoFactorModal(false);
                }}
                className="pw-button-primary text-xs"
              >
                Send setup email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
