"use client";

import React, { useState, useEffect } from "react";
import {
  UserRound,
  Mail,
  Phone,
  KeyRound,
  AlertTriangle,
  Save,
  ChevronRight,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { settingsService } from "@/lib/services/settings.service";
import { useToast } from "@/components/settings/Toast";
import { UserProfile } from "@/lib/types/settings";

export default function ProfilePage() {
  const authUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Modals
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Delete Account Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const data = await settingsService.getUserProfile();
        setProfile(data);
        const parts = (data.name || "").trim().split(" ");
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" ") || "");
        setPhoneNumber(data.phoneNumber || "");
      } catch (err: unknown) {
        showToast("Unable to load profile data. Using current session.", "error");
        if (authUser) {
          const parts = (authUser.name || "").trim().split(" ");
          setFirstName(parts[0] || "");
          setLastName(parts.slice(1).join(" ") || "");
          setProfile({
            id: authUser.id,
            name: authUser.name,
            email: authUser.email,
          });
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [authUser, showToast]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      showToast("First name is required", "error");
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    setIsSaving(true);
    try {
      const updated = await settingsService.updateProfile({
        name: fullName,
        phoneNumber: phoneNumber.trim() || undefined,
      });
      setUser({
        ...(authUser || { id: updated.id, email: updated.email }),
        name: updated.name,
      });
      setProfile((prev) => (prev ? { ...prev, name: updated.name } : updated));
      showToast("Profile updated successfully", "success");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update profile";
      showToast(message, "error");
    } finally {
      setIsSaving(false);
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

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm");
      return;
    }
    setDeleteError("");
    setIsDeleting(true);
    try {
      await settingsService.requestAccountDeletion();
      showToast("Account and all data permanently deleted", "info");
      setShowDeleteModal(false);
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Account deletion is not available right now.";
      setDeleteError(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading profile">
        <div className="pw-card p-6 space-y-4">
          <div className="h-6 w-36 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-10 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
            <div className="h-10 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
          </div>
        </div>
        <div className="pw-card p-6 space-y-4">
          <div className="h-6 w-36 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
          <div className="h-10 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Personal Info Form */}
      <form onSubmit={handleSaveProfile} className="pw-card p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <UserRound size={18} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Personal Information
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Update your identity details as displayed on invoices and reports.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="first-name-input"
              className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5"
            >
              First name
            </label>
            <input
              id="first-name-input"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Ayush"
              className="pw-input"
              required
            />
          </div>
          <div>
            <label
              htmlFor="last-name-input"
              className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5"
            >
              Last name
            </label>
            <input
              id="last-name-input"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Ratna"
              className="pw-input"
            />
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            Account Contact
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="email-input"
                className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <input
                  id="email-input"
                  type="email"
                  value={profile?.email || authUser?.email || ""}
                  disabled
                  className="pw-input bg-[var(--surface-secondary)] text-[var(--text-muted)] cursor-not-allowed !pl-10"
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone-input"
                className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5"
              >
                Phone number
              </label>
              <div className="relative">
                <input
                  id="phone-input"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Not added"
                  className="pw-input !pl-10"
                />
                <Phone
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="pw-button-primary disabled:opacity-50 inline-flex items-center gap-2"
          >
            {isSaving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>Save changes</span>
          </button>
        </div>
      </form>

      {/* Account Security Quick Action */}
      <div className="pw-card p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Account Credentials
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Keep your authentication credentials protected.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)]">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                <KeyRound size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Change password
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Update your current password to maintain account security.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPasswordError("");
                setShowPasswordModal(true);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Update</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pw-card border-red-200 dark:border-red-900/40 p-6 space-y-3 bg-red-50/20 dark:bg-red-950/10">
        <div className="flex items-center gap-2" style={{ color: "#ff0000" }}>
          <AlertTriangle size={18} strokeWidth={2} style={{ color: "#ff0000" }} aria-hidden="true" />
          <h2 className="text-sm font-bold" style={{ color: "#ff0000" }}>Danger Zone</h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Deleting your Paywatch account permanently removes your profile, recurring subscriptions, and disconnects all linked financial institutions. This action cannot be reversed.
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

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="password-modal-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowPasswordModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="password-modal-title" className="text-sm font-bold text-[var(--text-primary)]">
                Change password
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
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    "Save new password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Dialog */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowDeleteModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="delete-modal-title" className="text-sm font-bold" style={{ color: "#ff0000" }}>
                Delete Paywatch account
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
                  To confirm permanent deletion, please type <strong className="text-[var(--text-primary)]">DELETE</strong> below:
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
