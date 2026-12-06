"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerFormSchema,
  RegisterFormInput,
} from "@/lib/validators";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/useAuthStore";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { analytics } from "@/lib/analytics";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

export default function Register() {
  const router = useRouter();
  const { isAuthenticated, setAuth } = useAuthStore();
  const { onboardingCompleted, setStep } = useOnboardingStore();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
  });

  const passwordValue = watch("password") || "";

  // Password requirements calculation: 8+ chars, number, special char, uppercase
  const hasMinLength = passwordValue.length >= 8;
  const hasNumber = /[0-9]/.test(passwordValue);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(passwordValue);
  const hasUppercase = /[A-Z]/.test(passwordValue);
  const isPasswordValid = hasMinLength && hasNumber && hasSpecialChar && hasUppercase;

  useEffect(() => {
    analytics.track("signup_started");
    if (isAuthenticated) {
      if (onboardingCompleted) {
        router.replace("/dashboard");
      } else {
        router.replace("/onboarding");
      }
    }
  }, [isAuthenticated, onboardingCompleted, router]);

  const onSubmit = async (data: RegisterFormInput) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const payload = {
        name: `${data.firstName.trim()} ${data.lastName.trim()}`,
        email: data.email.trim().toLowerCase(),
        password: data.password,
      };

      const response = await apiClient.post("/auth/register", payload);
      const { user, token } = response.data.data;

      // Store authenticated session
      setAuth(user, token);

      // Track successful registration
      analytics.track("signup_completed", { email: user.email });

      // Initialize onboarding step to welcome
      setStep("welcome");

      // Redirect into the onboarding shell
      router.replace("/onboarding?step=welcome");
    } catch (err: any) {
      const status = err.response?.status;
      const apiError = err.response?.data?.error || err.response?.data?.message;

      if (status === 409 || apiError?.toLowerCase().includes("already exists")) {
        setErrorMessage(
          "An account with this email already exists. Try signing in instead."
        );
      } else if (status === 429) {
        setErrorMessage("Too many attempts. Please try again in a few moments.");
      } else if (status === 400) {
        setErrorMessage(
          apiError || "Please check your information and try again."
        );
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
            Let&apos;s get started.
          </h1>
          <p className="mt-1.5 text-sm leading-[1.5] text-[var(--text-secondary)]">
            Set up your Paywatch account.
          </p>
        </div>

        {/* Register Card */}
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
            {/* Name Fields Row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  First name
                </label>
                <input
                  id="firstName"
                  {...register("firstName")}
                  type="text"
                  autoComplete="given-name"
                  placeholder="Jane"
                  aria-invalid={Boolean(errors.firstName)}
                  aria-describedby={errors.firstName ? "firstName-error" : undefined}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                />
                {errors.firstName && (
                  <p
                    id="firstName-error"
                    className="mt-1 text-[11px] font-medium text-red-500"
                  >
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Last name
                </label>
                <input
                  id="lastName"
                  {...register("lastName")}
                  type="text"
                  autoComplete="family-name"
                  placeholder="Doe"
                  aria-invalid={Boolean(errors.lastName)}
                  aria-describedby={errors.lastName ? "lastName-error" : undefined}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                />
                {errors.lastName && (
                  <p
                    id="lastName-error"
                    className="mt-1 text-[11px] font-medium text-red-500"
                  >
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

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
                placeholder="jane@example.com"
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
              </div>

              <div className="relative mt-1.5">
                <input
                  id="password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a secure password"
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

              {/* Password Rule Hint / Error */}
              {errors.password ? (
                <p
                  id="password-error"
                  className="mt-1.5 text-[11px] font-medium text-red-500"
                >
                  {errors.password.message}
                </p>
              ) : passwordValue && !isPasswordValid ? (
                <p
                  id="password-hint"
                  className="mt-1.5 text-[11px] text-[var(--text-secondary)]"
                >
                  Password must be at least 8 characters and include a number, special character, and uppercase letter.
                </p>
              ) : null}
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
                    <span>Creating your account...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sign In Link */}
          <div className="mt-6 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[var(--primary)] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Privacy Note */}
        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          By signing up, you agree to Paywatch&apos;s Terms and Privacy Policy.
        </p>
      </div>
    </main>
  );
}
