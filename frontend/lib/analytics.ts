export type AnalyticsEvent =
  | "signup_started"
  | "signup_completed"
  | "onboarding_started"
  | "profession_selected"
  | "use_cases_selected"
  | "primary_goal_selected"
  | "payment_preferences_selected"
  | "connection_started"
  | "connection_completed"
  | "connection_failed"
  | "subscription_discovery_started"
  | "subscription_discovery_completed"
  | "subscription_added"
  | "onboarding_completed"
  | "onboarding_skipped";

export interface AnalyticsService {
  track(event: AnalyticsEvent, properties?: Record<string, unknown>): void;
}

class ConsoleAnalyticsService implements AnalyticsService {
  track(event: AnalyticsEvent, properties?: Record<string, unknown>): void {
    if (process.env.NODE_ENV !== "production") {
      // In development, log events cleanly for auditability
      // Avoid logging sensitive information
      const safeProps = { ...properties };
      delete safeProps.password;
      delete safeProps.token;
      console.debug(`[Analytics] ${event}`, safeProps);
    }
    // Future analytics SDK integration (e.g. PostHog, Segment, Mixpanel)
    // can be hooked in here without changing component code.
  }
}

export const analytics = new ConsoleAnalyticsService();
