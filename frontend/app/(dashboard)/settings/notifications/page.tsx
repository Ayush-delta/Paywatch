"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  Save,
  Loader2,
  Mail,
  Smartphone,
  AppWindow,
  AlertCircle,
  Clock,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { settingsService } from "@/lib/services/settings.service";
import { NotificationPreferences } from "@/lib/types/settings";
import { useToast } from "@/components/settings/Toast";

interface SwitchProps {
  id: string;
  checked?: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}

function AccessibleSwitch({ id, checked = false, onChange, disabled, label }: SwitchProps) {
  const isChecked = !!checked;
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!isChecked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        isChecked ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          isChecked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function NotificationsPage() {
  const { showToast } = useToast();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    upcomingRenewal: true,
    renewal7Days: true,
    renewal5Days: true,
    renewal2Days: true,
    renewal1Day: true,
    paymentFailed: true,
    priceChange: true,
    newPaymentDetected: true,
    emailEnabled: true,
    pushEnabled: false,
    inAppEnabled: true,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrefs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await settingsService.getNotificationPreferences();
      setPreferences(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load preferences";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPrefs();
  }, []);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await settingsService.updateNotificationPreferences(preferences);
      setPreferences(updated);
      showToast("Notification preferences saved successfully", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save preferences";
      showToast(msg, "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading notification preferences">
        <div className="pw-card p-6 space-y-4">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-[var(--surface-secondary)]" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-[var(--surface-secondary)]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pw-card p-8 text-center space-y-4 border-red-200 dark:border-red-900/40">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500">
          <AlertCircle size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Unable to load notification preferences
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">{error}</p>
        </div>
        <button
          onClick={fetchPrefs}
          className="pw-button-secondary text-xs inline-flex items-center gap-1.5"
        >
          <span>Try again</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Notification Preferences
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Configure how and when Paywatch alerts you before money leaves your account.
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="pw-button-primary text-xs inline-flex items-center gap-1.5 self-start sm:self-auto disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Save size={13} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>Save preferences</span>
        </button>
      </div>

      {/* Subscription Alerts */}
      <div className="pw-card p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Subscription Alerts
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Set customized thresholds for upcoming recurring charges.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {/* Upcoming renewal master */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Bell size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Upcoming renewal notifications
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Receive heads-up reminders for active subscriptions
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="upcoming-renewal-switch"
              label="Toggle upcoming renewal notifications"
              checked={preferences.upcomingRenewal}
              onChange={() => handleToggle("upcomingRenewal")}
            />
          </div>

          {/* Alert Timelines */}
          <div className="py-3 pl-11 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Renewal Reminder Intervals
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-[var(--text-muted)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">7 days before</span>
                </div>
                <AccessibleSwitch
                  id="interval-7d"
                  label="7 days before"
                  checked={preferences.renewal7Days}
                  disabled={!preferences.upcomingRenewal}
                  onChange={() => handleToggle("renewal7Days")}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-[var(--text-muted)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">5 days before</span>
                </div>
                <AccessibleSwitch
                  id="interval-5d"
                  label="5 days before"
                  checked={preferences.renewal5Days}
                  disabled={!preferences.upcomingRenewal}
                  onChange={() => handleToggle("renewal5Days")}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-[var(--text-muted)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">2 days before</span>
                </div>
                <AccessibleSwitch
                  id="interval-2d"
                  label="2 days before"
                  checked={preferences.renewal2Days}
                  disabled={!preferences.upcomingRenewal}
                  onChange={() => handleToggle("renewal2Days")}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-[var(--text-muted)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">1 day before</span>
                </div>
                <AccessibleSwitch
                  id="interval-1d"
                  label="1 day before"
                  checked={preferences.renewal1Day}
                  disabled={!preferences.upcomingRenewal}
                  onChange={() => handleToggle("renewal1Day")}
                />
              </div>
            </div>
          </div>

          {/* Payment Failed */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
                <AlertTriangle size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Payment failed alerts
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Get notified when a scheduled subscription charge is declined or fails
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="payment-failed-switch"
              label="Payment failed alerts"
              checked={preferences.paymentFailed}
              onChange={() => handleToggle("paymentFailed")}
            />
          </div>

          {/* Price Change */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <TrendingUp size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Price change alerts
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Instant warning when an existing service charges higher than historical pricing
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="price-change-switch"
              label="Price change alerts"
              checked={preferences.priceChange}
              onChange={() => handleToggle("priceChange")}
            />
          </div>

          {/* New recurring detected */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  New recurring payment detected
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Notify when transactions suggest a newly activated trial or recurring plan
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="new-payment-switch"
              label="New recurring payment detected"
              checked={preferences.newPaymentDetected}
              onChange={() => handleToggle("newPaymentDetected")}
            />
          </div>
        </div>
      </div>

      {/* Delivery Channels */}
      <div className="pw-card p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Delivery Channels
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Choose where Paywatch sends your notifications.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {/* Email */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Email notifications
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Digest and critical renewal reminders sent to your primary email
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="email-channel-switch"
              label="Email notifications"
              checked={preferences.emailEnabled}
              onChange={() => handleToggle("emailEnabled")}
            />
          </div>

          {/* Push */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <Smartphone size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Push notifications
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Mobile push alerts (requires companion device or web notification permission)
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="push-channel-switch"
              label="Push notifications"
              checked={preferences.pushEnabled}
              onChange={() => handleToggle("pushEnabled")}
            />
          </div>

          {/* In-app */}
          <div className="flex items-center justify-between py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                <AppWindow size={16} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  In-app notifications
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Badges and activity indicators within your Paywatch dashboard
                </p>
              </div>
            </div>
            <AccessibleSwitch
              id="inapp-channel-switch"
              label="In-app notifications"
              checked={preferences.inAppEnabled}
              onChange={() => handleToggle("inAppEnabled")}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
