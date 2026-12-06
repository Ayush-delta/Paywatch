"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, ResetPasswordInput } from "@/lib/validators";
import { apiClient } from "@/lib/api-client";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: "" },
  });

  useEffect(() => {
    if (token) {
      setValue("token", token);
    }
  }, [token, setValue]);

  const onSubmit = async (data: ResetPasswordInput) => {
    setLoading(true);
    setError("");

    try {
      await apiClient.post("/auth/reset-password", {
        token: data.token || token,
        password: data.password,
      });
      setDone(true);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Unable to reset password. The recovery link may be expired."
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
            Choose a new password
          </h1>
          <p className="mt-1.5 text-sm leading-[1.5] text-[var(--text-secondary)]">
            Create a secure password for your account.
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
                Password updated
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                Your password has been successfully reset. You can now sign in with your new credentials.
              </p>
              <div className="mt-6">
                <Link
                  href="/login"
                  className="pw-button-primary w-full py-2.5 text-xs"
                >
                  <span>Sign in now</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <input type="hidden" {...register("token")} />

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  New password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="8+ chars, number, special char & uppercase"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 pr-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {errors.password.message}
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
                      <span>Updating password...</span>
                    </>
                  ) : (
                    <>
                      <span>Reset password</span>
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

export default function ResetPassword() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-[var(--primary)]" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
