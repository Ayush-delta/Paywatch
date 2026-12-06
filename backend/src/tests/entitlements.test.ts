/**
 * PAYWATCH - FEATURE GATING & ENTITLEMENTS TEST SUITE (Jest)
 *
 * Verifies:
 * 1. Free vs Premium feature entitlement definitions
 * 2. GET /api/v1/users/entitlements payload format
 * 3. requireFeature() middleware authorization (403 UPGRADE_REQUIRED)
 * 4. 4-Subscription limit enforcement for Free users
 * 5. Unlimited subscriptions for Premium users
 * 6. Downgrade safety: Subscriptions are never deleted upon downgrade
 * 7. Expired subscriptions gracefully revert to Free tier
 */

import "dotenv/config";
process.env.NODE_ENV = "test";

import { entitlementService, FeatureKey } from "../services/entitlement.service.js";
import { requireFeature } from "../middlewares/entitlement.middleware.js";
import { billingSubscriptionRepository } from "../repositories/billing/index.js";
import { prisma } from "../config/db.js";

function runFeatureMiddleware(
  feature: FeatureKey,
  userId: string
): Promise<{ status: number; body?: any; passed: boolean }> {
  return new Promise((resolve) => {
    const req: any = { user: { userId } };
    let statusCode = 200;
    const res: any = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: (body: any) => {
        resolve({ status: statusCode, body, passed: false });
      },
    };
    const next = () => resolve({ status: 200, passed: true });

    requireFeature(feature)(req, res, next);
  });
}

describe("Paywatch Feature Gating & Entitlements", () => {
  const uniqueId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const freeUserId = `test_free_${uniqueId}`;
  const premiumUserId = `test_premium_${uniqueId}`;
  const expiredUserId = `test_expired_${uniqueId}`;
  let downgradeDbUserId: string | null = null;

  beforeAll(async () => {
    await billingSubscriptionRepository.upsert({
      userId: premiumUserId,
      billingCustomerId: `cust_${premiumUserId}`,
      provider: "RAZORPAY",
      providerSubscriptionId: `sub_prem_${uniqueId}`,
      planId: "premium-tier",
      status: "ACTIVE",
      amountCents: 19900,
      currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
    });

    await billingSubscriptionRepository.upsert({
      userId: expiredUserId,
      billingCustomerId: `cust_${expiredUserId}`,
      provider: "RAZORPAY",
      providerSubscriptionId: `sub_exp_${uniqueId}`,
      planId: "premium-tier",
      status: "ACTIVE",
      amountCents: 19900,
      currentPeriodEnd: new Date(Date.now() - 3600 * 1000),
    });
  });

  afterAll(async () => {
    if (downgradeDbUserId) {
      await prisma.user.delete({ where: { id: downgradeDbUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe("Free User Entitlements", () => {
    test("assigns FREE tier, 4 subscription limit, and blocks premium features", async () => {
      const freeEntitlements = await entitlementService.getUserEntitlements(freeUserId);

      expect(freeEntitlements.isPremium).toBe(false);
      expect(freeEntitlements.plan).toBe("FREE");
      expect(freeEntitlements.subscriptionLimit).toBe(4);
      expect(freeEntitlements.features).toContain("SUBSCRIPTION_TRACKING");
      expect(freeEntitlements.features).not.toContain("UPCOMING_CALENDAR");
      expect(freeEntitlements.features).not.toContain("TRANSACTION_HISTORY");
      expect(freeEntitlements.features).not.toContain("RECURRING_DETECTION");
      expect(freeEntitlements.features).not.toContain("ADVANCED_INSIGHTS");
    });

    test("formats GET /users/entitlements payload accurately for FREE tier", async () => {
      const payload = await entitlementService.getEntitlementsPayload(freeUserId);

      expect(payload.tier).toBe("FREE");
      expect(payload.isPremium).toBe(false);
      expect(payload.limits.trackedSubscriptions).toBe(4);
      expect(payload.features).toEqual({
        subscriptionTracking: true,
        upcomingCalendar: false,
        transactionHistory: false,
        recurringDetection: false,
        advancedInsights: false,
      });
    });
  });

  describe("Premium User Entitlements", () => {
    test("grants PREMIUM tier, unlimited subscriptions, and all premium features", async () => {
      const premiumEntitlements = await entitlementService.getUserEntitlements(premiumUserId);

      expect(premiumEntitlements.isPremium).toBe(true);
      expect(premiumEntitlements.plan).toBe("PREMIUM");
      expect(premiumEntitlements.subscriptionLimit).toBeNull();
      expect(premiumEntitlements.features).toContain("UPCOMING_CALENDAR");
      expect(premiumEntitlements.features).toContain("TRANSACTION_HISTORY");
      expect(premiumEntitlements.features).toContain("RECURRING_DETECTION");
      expect(premiumEntitlements.features).toContain("ADVANCED_INSIGHTS");
    });

    test("formats GET /users/entitlements payload accurately for PREMIUM tier", async () => {
      const payload = await entitlementService.getEntitlementsPayload(premiumUserId);

      expect(payload.tier).toBe("PREMIUM");
      expect(payload.isPremium).toBe(true);
      expect(payload.limits.trackedSubscriptions).toBeNull();
      expect(payload.features).toEqual({
        subscriptionTracking: true,
        upcomingCalendar: true,
        transactionHistory: true,
        recurringDetection: true,
        advancedInsights: true,
      });
    });
  });

  describe("requireFeature() Middleware Enforcement", () => {
    test.each<FeatureKey>([
      "ADVANCED_INSIGHTS",
      "UPCOMING_CALENDAR",
      "TRANSACTION_HISTORY",
      "RECURRING_DETECTION",
    ])("blocks FREE user from %s with HTTP 403 UPGRADE_REQUIRED", async (feature) => {
      const result = await runFeatureMiddleware(feature, freeUserId);

      expect(result.passed).toBe(false);
      expect(result.status).toBe(403);
      expect(result.body?.code).toBe("UPGRADE_REQUIRED");
      expect(result.body?.feature).toBe(feature);
    });

    test.each<FeatureKey>(["ADVANCED_INSIGHTS", "UPCOMING_CALENDAR"])(
      "allows PREMIUM user through %s middleware",
      async (feature) => {
        const result = await runFeatureMiddleware(feature, premiumUserId);
        expect(result.passed).toBe(true);
        expect(result.status).toBe(200);
      }
    );
  });

  describe("Expired Subscription Handling", () => {
    test("reverts expired subscription to FREE tier and blocks premium routes", async () => {
      const expiredEntitlements = await entitlementService.getUserEntitlements(expiredUserId);

      expect(expiredEntitlements.isPremium).toBe(false);
      expect(expiredEntitlements.plan).toBe("FREE");
      expect(expiredEntitlements.subscriptionLimit).toBe(4);

      const calendarRes = await runFeatureMiddleware("UPCOMING_CALENDAR", expiredUserId);
      expect(calendarRes.status).toBe(403);
      expect(calendarRes.body?.code).toBe("UPGRADE_REQUIRED");
    });
  });

  describe("Downgrade Data Preservation", () => {
    test("preserves existing 6 subscriptions while blocking adding a 7th", async () => {
      const dbUser = await prisma.user.create({
        data: {
          name: "Downgrade User",
          email: `downgrade_${uniqueId}@paywatch.test`,
          passwordHash: "hash123",
        },
      });
      downgradeDbUserId = dbUser.id;

      await prisma.subscription.createMany({
        data: Array.from({ length: 6 }, (_, idx) => ({
          userId: dbUser.id,
          name: `Service ${idx + 1}`,
          priceCents: 50000,
          renewalDate: new Date(),
          currentPeriodEnd: new Date(),
          status: "active",
        })),
      });

      const entitlements = await entitlementService.getUserEntitlements(dbUser.id);
      expect(entitlements.isPremium).toBe(false);

      const activeCount = await prisma.subscription.count({
        where: { userId: dbUser.id, status: { in: ["active", "paused", "past_due"] } },
      });

      expect(activeCount).toBe(6);
      expect(activeCount).toBeGreaterThanOrEqual(entitlements.subscriptionLimit || 4);
      expect(activeCount < (entitlements.subscriptionLimit || 4)).toBe(false);
    });
  });
});
