/**
 * PAYWATCH - POSTGRESQL MIGRATION & DATA INTEGRITY TEST SUITE (Jest)
 *
 * Verifies against the configured PostgreSQL database (Neon):
 * 1. Applied Prisma migrations in `_prisma_migrations` and presence of all schema tables
 * 2. User, UserSession, NotificationPreference & PaymentMethod (razorpayTokenId) persistence
 * 3. Plan & Subscription lifecycle relations
 * 4. SubscriptionEvent audit history (previousValue / newValue JSON)
 * 5. Invoice (autoincrement number), InvoiceLineItem & double-entry LedgerEntry
 * 6. Transaction, Merchant & MerchantAlias normalization
 * 7. Other Events: Activity, SecurityEvent, Notification, WebhookEvent, SavingsEvent & Payout
 * 8. Relational cascades & clean teardown
 */

import "dotenv/config";
process.env.NODE_ENV = "test";

import crypto from "crypto";
import { prisma } from "../config/db.js";

describe("Paywatch PostgreSQL Migration & Data Integrity", () => {
  const runId = `${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

  let createdUserId: string | null = null;
  let createdPlanId: string | null = null;
  let createdMerchantId: string | null = null;
  let createdWebhookEventId: string | null = null;

  afterAll(async () => {
    if (createdUserId) {
      await prisma.user.delete({ where: { id: createdUserId } }).catch(() => {});
    }
    if (createdPlanId) {
      await prisma.plan.delete({ where: { id: createdPlanId } }).catch(() => {});
    }
    if (createdMerchantId) {
      await prisma.merchant.delete({ where: { id: createdMerchantId } }).catch(() => {});
    }
    if (createdWebhookEventId) {
      await prisma.webhookEvent.delete({ where: { id: createdWebhookEventId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  test("1. Prisma migration history and all 19 public tables exist", async () => {
    const migrations = await prisma.$queryRaw<
      Array<{ migration_name: string; finished_at: Date | null; rolled_back_at: Date | null }>
    >`SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations" ORDER BY started_at ASC`;

    const migrationNames = migrations.map((m) => m.migration_name);
    expect(migrationNames).toContain("0001_paywatch_production");
    expect(migrationNames).toContain("0002_remove_stripe_add_razorpay_token");
    expect(migrations.every((m) => m.finished_at !== null && m.rolled_back_at === null)).toBe(true);

    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `;
    const tableNames = tables.map((t) => t.tablename);

    const expectedTables = [
      "User",
      "UserSession",
      "Plan",
      "Subscription",
      "SubscriptionEvent",
      "Invoice",
      "InvoiceLineItem",
      "LedgerEntry",
      "PaymentMethod",
      "Transaction",
      "Merchant",
      "MerchantAlias",
      "Notification",
      "NotificationPreference",
      "Activity",
      "SecurityEvent",
      "WebhookEvent",
      "SavingsEvent",
      "Payout",
    ];

    for (const table of expectedTables) {
      expect(tableNames).toContain(table);
    }
  });

  test("2. End-to-end relational persistence for User, Subscription, SubscriptionEvent, Invoice, Transaction & other events", async () => {
    // 1) User + Session + NotificationPreference + PaymentMethod
    const user = await prisma.user.create({
      data: {
        name: "Paywatch Test User",
        email: `pg_test_${runId}@paywatch.test`,
        passwordHash: "hashed_pw_test_only",
        sessions: {
          create: {
            refreshTokenHash: `rt_hash_${runId}`,
            userAgent: "Paywatch-Jest/1.0",
            ip: "127.0.0.1",
            expiresAt: new Date(Date.now() + 7 * 86400000),
          },
        },
        notificationPrefs: {
          create: {
            renewal7Days: true,
            renewal5Days: true,
            renewal2Days: true,
            renewal1Day: true,
            emailEnabled: true,
            pushEnabled: false,
          },
        },
        paymentMethods: {
          create: {
            brand: "Visa",
            last4: "4366",
            expiryMonth: 12,
            expiryYear: 2028,
            isDefault: true,
            razorpayTokenId: `token_rzp_${runId}`,
          },
        },
      },
      include: {
        sessions: true,
        notificationPrefs: true,
        paymentMethods: true,
      },
    });
    createdUserId = user.id;

    expect(user.id).toBeTruthy();
    expect(user.sessions).toHaveLength(1);
    expect(user.notificationPrefs?.pushEnabled).toBe(false);
    expect(user.paymentMethods[0]?.razorpayTokenId).toBe(`token_rzp_${runId}`);

    // 2) Plan + Subscription + SubscriptionEvent
    const plan = await prisma.plan.create({
      data: {
        name: `Test Plan ${runId}`,
        priceCents: 64900,
        billingCycle: "monthly",
        category: "Entertainment",
        currency: "INR",
      },
    });
    createdPlanId = plan.id;

    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 86400000);

    const subscription = await prisma.subscription.create({
      data: {
        userId: user.id,
        planId: plan.id,
        paymentMethodId: user.paymentMethods[0].id,
        name: "Netflix Premium",
        priceCents: 64900,
        currency: "INR",
        frequency: "monthly",
        category: "Entertainment",
        paymentMethod: "Visa •••• 4366",
        status: "active",
        renewalDate: nextMonth,
        currentPeriodEnd: nextMonth,
        metadata: { source: "jest_migration_test" },
        events: {
          create: [
            {
              type: "CREATED",
              newValue: { status: "active", priceCents: 64900 },
            },
            {
              type: "PRICE_CHANGED",
              previousValue: { priceCents: 49900 },
              newValue: { priceCents: 64900 },
            },
          ],
        },
      },
      include: { events: true, plan: true },
    });

    expect(subscription.plan?.id).toBe(plan.id);
    expect(subscription.events).toHaveLength(2);
    expect((subscription.events[1].previousValue as any)?.priceCents).toBe(49900);
    expect((subscription.events[1].newValue as any)?.priceCents).toBe(64900);

    // 3) Invoice + InvoiceLineItem + LedgerEntry
    const invoice = await prisma.invoice.create({
      data: {
        subscriptionId: subscription.id,
        amountCents: 64900,
        currency: "INR",
        status: "paid",
        pdfUrl: `/api/v1/billing/invoices/test-${runId}.pdf`,
        lineItems: {
          create: [
            {
              description: "Netflix Premium — Monthly Cycle",
              quantity: 1,
              amountCents: 64900,
            },
          ],
        },
        ledgerEntries: {
          create: [
            { accountType: "cash", direction: "debit", amountCents: 64900 },
            { accountType: "revenue", direction: "credit", amountCents: 64900 },
          ],
        },
      },
      include: { lineItems: true, ledgerEntries: true },
    });

    expect(invoice.number).toBeGreaterThan(0);
    expect(invoice.lineItems).toHaveLength(1);
    const debits = invoice.ledgerEntries
      .filter((l) => l.direction === "debit")
      .reduce((sum, l) => sum + l.amountCents, 0);
    const credits = invoice.ledgerEntries
      .filter((l) => l.direction === "credit")
      .reduce((sum, l) => sum + l.amountCents, 0);
    expect(debits).toBe(64900);
    expect(debits).toBe(credits);

    // 4) Merchant + MerchantAlias + Transaction
    const merchant = await prisma.merchant.create({
      data: {
        name: `Netflix_${runId}`,
        category: "Entertainment",
        aliases: {
          create: [{ alias: `NETFLIX.COM_${runId}` }],
        },
      },
      include: { aliases: true },
    });
    createdMerchantId = merchant.id;

    const tx = await prisma.transaction.create({
      data: {
        userId: user.id,
        subscriptionId: subscription.id,
        merchant: `NETFLIX.COM_${runId}`,
        normalizedMerchant: merchant.name,
        amountCents: 64900,
        currency: "INR",
        category: "Entertainment",
        transactionDate: now,
        recurringScore: 98,
        metadata: { channel: "card_mandate" },
      },
    });

    expect(merchant.aliases).toHaveLength(1);
    expect(tx.subscriptionId).toBe(subscription.id);
    expect(tx.recurringScore).toBe(98);

    // 5) Other Events: Activity, SecurityEvent, Notification, WebhookEvent, SavingsEvent, Payout
    const [activity, securityEvent, notification, webhookEvent, savingsEvent, payout] =
      await prisma.$transaction([
        prisma.activity.create({
          data: {
            userId: user.id,
            type: "subscription_added",
            message: "Added Netflix Premium",
            meta: { subscriptionId: subscription.id },
            ip: "127.0.0.1",
          },
        }),
        prisma.securityEvent.create({
          data: {
            userId: user.id,
            type: "login_success",
            severity: "low",
            message: "Authenticated session created",
            ip: "127.0.0.1",
            metadata: { mfa: false },
          },
        }),
        prisma.notification.create({
          data: {
            userId: user.id,
            type: "renewal_upcoming",
            title: "Netflix renews in 3 days",
            message: "Your ₹649 subscription will renew soon.",
            data: { subscriptionId: subscription.id },
          },
        }),
        prisma.webhookEvent.create({
          data: {
            id: `evt_pg_${runId}`,
            type: "subscription.charged",
            status: "processed",
            attempts: 1,
            processedAt: now,
          },
        }),
        prisma.savingsEvent.create({
          data: {
            userId: user.id,
            subscriptionId: subscription.id,
            amountCents: 19900,
            reason: "Downgraded unused add-on",
          },
        }),
        prisma.payout.create({
          data: {
            userId: user.id,
            amountCents: 19900,
            status: "completed",
          },
        }),
      ]);
    createdWebhookEventId = webhookEvent.id;

    expect(activity.type).toBe("subscription_added");
    expect(securityEvent.severity).toBe("low");
    expect(notification.type).toBe("renewal_upcoming");
    expect(webhookEvent.status).toBe("processed");
    expect(savingsEvent.amountCents).toBe(19900);
    expect(payout.status).toBe("completed");

    // 6) Full relational read & cascade deletion check
    const fetchedUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        subscriptions: {
          include: {
            invoices: { include: { lineItems: true, ledgerEntries: true } },
            events: true,
          },
        },
        transactions: true,
        activities: true,
        securityEvents: true,
        notifications: true,
        savingsEvents: true,
        payouts: true,
      },
    });

    expect(fetchedUser?.subscriptions).toHaveLength(1);
    expect(fetchedUser?.subscriptions[0]?.invoices[0]?.id).toBe(invoice.id);

    await prisma.user.delete({ where: { id: user.id } });
    createdUserId = null;

    const counts = await Promise.all([
      prisma.subscription.count({ where: { id: subscription.id } }),
      prisma.subscriptionEvent.count({ where: { subscriptionId: subscription.id } }),
      prisma.invoice.count({ where: { id: invoice.id } }),
      prisma.transaction.count({ where: { id: tx.id } }),
      prisma.activity.count({ where: { id: activity.id } }),
      prisma.securityEvent.count({ where: { id: securityEvent.id } }),
    ]);

    expect(counts).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
