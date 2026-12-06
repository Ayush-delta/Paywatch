"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { OnboardingStep } from "@/lib/types/onboarding";
import { analytics } from "@/lib/analytics";

import OnboardingShell from "@/components/onboarding/OnboardingShell";
import WelcomeStep from "@/components/onboarding/WelcomeStep";
import ProfessionStep from "@/components/onboarding/ProfessionStep";
import UseCaseStep from "@/components/onboarding/UseCaseStep";
import GoalStep from "@/components/onboarding/GoalStep";
import PaymentStep from "@/components/onboarding/PaymentStep";
import ConnectStep, { ConnectStepState } from "@/components/onboarding/ConnectStep";
import DiscoveryStep from "@/components/onboarding/DiscoveryStep";
import CompleteStep from "@/components/onboarding/CompleteStep";

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user, isAuthenticated } = useAuthStore();
  const onboardingStore = useOnboardingStore();

  const [connectStepState, setConnectStepState] = useState<ConnectStepState>("intro");

  // Extract first name for personalized greetings
  const firstName = user?.name ? user.name.split(" ")[0] : "";

  // Step state management with URL recovery
  const currentStep = onboardingStore.currentStep;

  // Sync step with URL search param on mount or param change
  useEffect(() => {
    const stepParam = searchParams.get("step") as OnboardingStep | null;
    const validSteps: OnboardingStep[] = [
      "welcome",
      "profession",
      "use_case",
      "goal",
      "payment_preferences",
      "connect",
      "discovery",
      "complete",
    ];

    if (stepParam && validSteps.includes(stepParam)) {
      if (stepParam !== onboardingStore.currentStep) {
        onboardingStore.setStep(stepParam);
      }
    }
  }, [searchParams, onboardingStore]);

  // Route Guard: Redirect unauthenticated users to /login
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    // If onboarding is already completed and no step parameter is present, redirect to dashboard
    if (onboardingStore.onboardingCompleted && !searchParams.get("step")) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, onboardingStore.onboardingCompleted, searchParams, router]);

  // Step change helper that updates URL for recovery
  const navigateToStep = useCallback(
    (step: OnboardingStep) => {
      onboardingStore.setStep(step);
      router.push(`/onboarding?step=${step}`, { scroll: true });
    },
    [onboardingStore, router]
  );

  // Handle user starting onboarding
  const handleStartOnboarding = () => {
    analytics.track("onboarding_started");
    navigateToStep("profession");
  };

  // Handle "I'll do this later" (dismiss onboarding, allow dashboard access)
  const handleDismissOnboarding = () => {
    onboardingStore.dismissOnboarding();
    router.push("/dashboard");
  };

  // Step 1: Profession
  const handleContinueProfession = () => {
    navigateToStep("use_case");
  };

  // Step 2: Use Cases
  const handleContinueUseCases = () => {
    navigateToStep("goal");
  };

  // Step 3: Goal
  const handleContinueGoal = () => {
    navigateToStep("payment_preferences");
  };

  // Step 4: Payment Preferences
  const handleContinuePaymentPreferences = () => {
    navigateToStep("connect");
  };

  // Manual subscription path
  const handleManualPath = () => {
    onboardingStore.setConnectionStatus("not_started");
    onboardingStore.completeOnboarding();
    router.push("/subscriptions?action=new");
  };

  // Skip connection
  const handleSkipConnection = () => {
    onboardingStore.setConnectionStatus("not_started");
    analytics.track("onboarding_skipped");
    navigateToStep("complete");
  };

  // Final Dashboard Handoff
  const handleFinishOnboarding = () => {
    onboardingStore.completeOnboarding();
    router.push("/dashboard");
  };

  // Back Navigation Map
  const handleBack = () => {
    switch (currentStep) {
      case "profession":
        navigateToStep("welcome");
        break;
      case "use_case":
        navigateToStep("profession");
        break;
      case "goal":
        navigateToStep("use_case");
        break;
      case "payment_preferences":
        navigateToStep("goal");
        break;
      case "connect":
        navigateToStep("payment_preferences");
        break;
      case "discovery":
        navigateToStep("connect");
        break;
      case "complete":
        navigateToStep("connect");
        break;
      default:
        break;
    }
  };

  // Render Step Content
  return (
    <>
      {/* Step: Welcome */}
      {currentStep === "welcome" && (
        <OnboardingShell>
          <WelcomeStep
            firstName={firstName}
            onStart={handleStartOnboarding}
            onDismiss={handleDismissOnboarding}
          />
        </OnboardingShell>
      )}

      {/* Step 1: Profession */}
      {currentStep === "profession" && (
        <OnboardingShell
          currentStepNumber={1}
          totalSteps={5}
          title="What best describes you?"
          subtitle="Choose the option that fits you best."
          showBack={true}
          onBack={handleBack}
          onContinue={handleContinueProfession}
          continueDisabled={!onboardingStore.profession}
        >
          <ProfessionStep
            value={onboardingStore.profession}
            onChange={(prof) => onboardingStore.setProfession(prof)}
          />
        </OnboardingShell>
      )}

      {/* Step 2: Use Cases */}
      {currentStep === "use_case" && (
        <OnboardingShell
          currentStepNumber={2}
          totalSteps={5}
          title="What brought you to Paywatch?"
          subtitle="Select everything that applies."
          showBack={true}
          onBack={handleBack}
          onContinue={handleContinueUseCases}
          continueDisabled={onboardingStore.useCases.length === 0}
        >
          <UseCaseStep
            selectedCases={onboardingStore.useCases}
            onToggle={(uc) => onboardingStore.toggleUseCase(uc)}
          />
        </OnboardingShell>
      )}

      {/* Step 3: Primary Goal */}
      {currentStep === "goal" && (
        <OnboardingShell
          currentStepNumber={3}
          totalSteps={5}
          title="What's your #1 goal with Paywatch?"
          subtitle="We will tailor your insights around this priority."
          showBack={true}
          onBack={handleBack}
          onContinue={handleContinueGoal}
          continueDisabled={!onboardingStore.primaryGoal}
        >
          <GoalStep
            value={onboardingStore.primaryGoal}
            onChange={(g) => onboardingStore.setPrimaryGoal(g)}
          />
        </OnboardingShell>
      )}

      {/* Step 4: Payment Preferences */}
      {currentStep === "payment_preferences" && (
        <OnboardingShell
          currentStepNumber={4}
          totalSteps={5}
          title="How do you usually pay for subscriptions?"
          subtitle="Select all payment methods you use regularly."
          showBack={true}
          onBack={handleBack}
          onContinue={handleContinuePaymentPreferences}
          continueDisabled={onboardingStore.paymentPreferences.length === 0}
        >
          <PaymentStep
            selectedPreferences={onboardingStore.paymentPreferences}
            onToggle={(pref) => onboardingStore.togglePaymentPreference(pref)}
          />
        </OnboardingShell>
      )}

      {/* Step 5: Connect Financial Account */}
      {currentStep === "connect" && (
        <OnboardingShell
          currentStepNumber={5}
          totalSteps={5}
          title={
            connectStepState === "intro"
              ? "Automatically find your subscriptions"
              : undefined
          }
          subtitle={
            connectStepState === "intro"
              ? "Connect a supported account to find recurring payments, or add them manually."
              : undefined
          }
          showBack={connectStepState === "intro"}
          onBack={handleBack}
          showSkip={false}
        >
          <ConnectStep
            onSuccess={(candidates, providerName) => {
              onboardingStore.setConnectionStatus("completed", providerName);
              if (candidates && candidates.length > 0) {
                onboardingStore.setDiscoveredSubscriptions(candidates);
                navigateToStep("discovery");
              } else {
                navigateToStep("complete");
              }
            }}
            onManual={handleManualPath}
            onSkip={handleSkipConnection}
            onStateChange={setConnectStepState}
          />
        </OnboardingShell>
      )}

      {/* Subscription Discovery Step */}
      {currentStep === "discovery" && (
        <OnboardingShell
          title={`We found ${
            onboardingStore.discoveredSubscriptions.filter(
              (c) => c.status !== "ignored"
            ).length
          } recurring payments 🎉`}
          subtitle="Review and add the subscriptions discovered from your payment history."
          showBack={true}
          onBack={handleBack}
          onContinue={() => navigateToStep("complete")}
          continueLabel="Continue"
          showSkip={true}
          skipLabel="Review later in dashboard"
          onSkip={() => navigateToStep("complete")}
        >
          <DiscoveryStep
            candidates={onboardingStore.discoveredSubscriptions}
            onToggleCandidate={(id) =>
              onboardingStore.toggleSubscriptionCandidate(id)
            }
            onIgnoreCandidate={(id) =>
              onboardingStore.ignoreSubscriptionCandidate(id)
            }
            onAddAll={() => onboardingStore.addAllDiscoveredSubscriptions()}
            onContinue={() => navigateToStep("complete")}
            onAddManual={handleManualPath}
            onRetry={() => navigateToStep("connect")}
            state={
              onboardingStore.discoveredSubscriptions.length > 0
                ? "success"
                : "empty"
            }
          />
        </OnboardingShell>
      )}

      {/* Final Step: Complete */}
      {currentStep === "complete" && (
        <OnboardingShell>
          <CompleteStep
            firstName={firstName}
            primaryGoal={onboardingStore.primaryGoal}
            addedSubscriptionsCount={
              onboardingStore.discoveredSubscriptions.filter(
                (c) => c.status === "added"
              ).length
            }
            onOpenDashboard={handleFinishOnboarding}
          />
        </OnboardingShell>
      )}
    </>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary)] text-white font-extrabold text-lg shadow-sm">
              P
            </span>
            <p className="text-xs font-semibold text-[var(--text-muted)] animate-pulse">
              Preparing Paywatch...
            </p>
          </div>
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
