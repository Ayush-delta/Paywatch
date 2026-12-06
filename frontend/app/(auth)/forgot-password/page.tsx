"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, ForgotPasswordInput } from "@/lib/validators";
import { apiClient } from "@/lib/api-client";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

export default function ForgotPassword() {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setLoading(true);
    setError("");
    try {
      await apiClient.post("/auth/forgot-password", data);
      setDone(true);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Unable to send reset instructions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-12 md:py-16 grid place-items-center">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] rounded-lg px-2 py-1"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary)] text-white font-bold text-lg shadow-sm">
              P
            </span>
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)] [letter-spacing:-0.02em]">
              PAYWATCH
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl [letter-spacing:-0.03em] sm:leading-[1.12]">
            Reset your password
          </h1>
          <p className="mt-1.5 text-sm leading-[1.5] text-[var(--text-secondary)]">
            Enter your email and we&apos;ll send recovery instructions.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {done ? (
            <div className="text-center py-4">
              <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <CheckCircle2 size={24} />
              </div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Check your inbox
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                If an account exists with that email, we&apos;ve sent password reset instructions.
              </p>
              <div className="mt-6">
                <Link
                  href="/login"
                  className="pw-button-primary w-full py-2.5 text-xs"
                >
                  <span>Return to sign in</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Email address
                </label>
                <input
                  id="email"
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="pw-button-primary w-full py-3 text-sm font-semibold tracking-wide disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Sending instructions...</span>
                    </>
                  ) : (
                    <>
                      <span>Send instructions</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Back link */}
          <div className="mt-6 border-t border-[var(--border)] pt-5 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft size={13} />
              <span>Back to sign in</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
