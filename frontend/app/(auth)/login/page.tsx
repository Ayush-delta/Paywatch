"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "@/lib/validators";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/useAuthStore";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const { isAuthenticated, setAuth } = useAuthStore();
  const { onboardingCompleted } = useOnboardingStore();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  useEffect(() => {
    if (isAuthenticated) {
      if (onboardingCompleted) {
        router.replace("/dashboard");
      } else {
        router.replace("/onboarding");
      }
    }
  }, [isAuthenticated, onboardingCompleted, router]);

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await apiClient.post("/auth/login", {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });

      const { user, token } = response.data.data;
      setAuth(user, token);

      // Route to dashboard or onboarding
      if (useOnboardingStore.getState().onboardingCompleted) {
        router.replace("/dashboard");
      } else {
        router.replace("/onboarding");
      }
    } catch (err: any) {
      const status = err.response?.status;
      const apiError = err.response?.data?.error || err.response?.data?.message;

      if (status === 401) {
        setErrorMessage("Invalid email or password. Please try again.");
      } else if (status === 429) {
        setErrorMessage("Too many login attempts. Please wait a few moments.");
      } else if (!err.response) {
        setErrorMessage(
          "Unable to connect to the server. Please check your internet connection."
        );
      } else {
        setErrorMessage(
          apiError || "An unexpected error occurred. Please try again."
        );
      }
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
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm leading-[1.5] text-[var(--text-secondary)]">
            See what is renewing and where your recurring money goes.
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          {errorMessage && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Email
              </label>
              <input
                id="email"
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
              />
              {errors.email && (
                <p
                  id="email-error"
                  className="mt-1 text-[11px] font-medium text-red-500"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative mt-1.5">
                <input
                  id="password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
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
                <p
                  id="password-error"
                  className="mt-1 text-[11px] font-medium text-red-500"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="pw-button-primary w-full py-3 text-sm font-semibold tracking-wide disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Create Account Link */}
          <div className="mt-6 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-secondary)]">
            New to Paywatch?{" "}
            <Link
              href="/register"
              className="font-semibold text-[var(--primary)] hover:underline"
            >
              Create an account
            </Link>
          </div>
        </div>

        {/* Footer Note */}
        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          Paywatch &bull; Personal Financial Command Center
        </p>
      </div>
    </main>
  );
}
