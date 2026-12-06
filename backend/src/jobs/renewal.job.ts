import { Queue, Worker } from "bullmq";
import { redis } from "../config/redis.js";
import { prisma } from "../config/db.js";
import { addFrequency } from "../utils.js";

export const renewalQueue = new Queue("subscription-renewals", { connection: redis });
export const notificationQueue = new Queue("subscription-notifications", { connection: redis });

export const initRenewalWorker = () => {
  const worker = new Worker("subscription-renewals", async (job) => {
    const subscription = await prisma.subscription.findUnique({ where: { id: job.data.subscriptionId }, include: { user: true } });
    if (!subscription || subscription.status !== "active") return;
    await prisma.$transaction(async tx => {
      const existing = await tx.invoice.findFirst({ where: { subscriptionId: subscription.id, createdAt: { gte: new Date(Date.now() - 36 * 3600000) } } });
      if (existing) return;
      const invoice = await tx.invoice.create({ data: { subscriptionId: subscription.id, amountCents: subscription.priceCents, currency: subscription.currency, status: "pending", lineItems: { create: { description: subscription.name, amountCents: subscription.priceCents } } } });
      const nextRenewal = addFrequency(subscription.renewalDate, subscription.frequency);
      await tx.subscription.update({ where: { id: subscription.id }, data: { renewalDate: nextRenewal, currentPeriodEnd: nextRenewal } });
      await tx.subscriptionEvent.create({ data: { subscriptionId: subscription.id, type: "renewal_invoice_created", newValue: { invoiceId: invoice.id, nextRenewal } } });
    });
  }, { connection: redis, concurrency: 20 });
  worker.on("failed", (job, err) => console.error("[Renewal Worker]", job?.id, err.message));
  return worker;
};

export const scanAndEnqueueRenewals = async () => {
  const lock = await redis.set("renewal-scan-lock", "1", "EX", 240, "NX");
  if (!lock) return;
  const now = new Date();
  let cursor: string | undefined;
  let total = 0;
  do {
    const rows = await prisma.subscription.findMany({ where: { status: "active", currentPeriodEnd: { lte: now } }, select: { id: true }, orderBy: { id: "asc" }, take: 500, ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}) });
    if (!rows.length) break;
    await renewalQueue.addBulk(rows.map(r => ({ name: `renew-${r.id}`, data: { subscriptionId: r.id }, opts: { jobId: `renew-${r.id}-${now.toISOString().slice(0,10)}`, removeOnComplete: 1000, removeOnFail: 5000 } })));
    total += rows.length; cursor = rows[rows.length - 1].id;
    if (rows.length < 500) break;
  } while (true);
  console.log(`[Renewal Scanner] queued ${total}`);
};

export const scheduleRenewalReminders = async () => {
  const now = new Date();
  for (const days of [7, 5, 2, 1]) {
    const start = new Date(now); start.setDate(start.getDate() + days); start.setHours(0,0,0,0);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    let cursor: string | undefined;
    do {
      const rows = await prisma.subscription.findMany({ where: { status: "active", renewalDate: { gte: start, lt: end } }, select: { id: true, userId: true, name: true, priceCents: true, currency: true, renewalDate: true }, orderBy: { id: "asc" }, take: 500, ...(cursor ? { skip:1, cursor:{id:cursor} } : {}) });
      if (!rows.length) break;
      await notificationQueue.addBulk(rows.map(r => ({ name: `renewal-reminder-${r.id}-${days}`, data: { ...r, days }, opts: { jobId: `reminder-${r.id}-${days}-${start.toISOString().slice(0,10)}`, removeOnComplete: 1000 } })));
      cursor = rows[rows.length-1].id; if(rows.length<500) break;
    } while(true);
  }
};

export const initNotificationWorker = () => new Worker("subscription-notifications", async job => {
  const { userId, name, priceCents, currency, renewalDate, days } = job.data;
  const pref = await prisma.notificationPreference.findUnique({ where: { userId } });
  const enabled = days===7 ? pref?.renewal7Days !== false : days===5 ? pref?.renewal5Days !== false : days===2 ? pref?.renewal2Days !== false : pref?.renewal1Day !== false;
  if (!enabled) return;
  const notification = await prisma.notification.create({ data: { userId, type: "renewal", title: `${name} renews in ${days} day${days===1?"":"s"}`, message: `${currency} ${(priceCents/100).toFixed(2)} is scheduled for ${new Date(renewalDate).toLocaleDateString()}.`, data: { subscriptionId: job.data.id, days } } });
  if (pref?.emailEnabled !== false && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    if (user) await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [user.email], subject: notification.title, html: `<p>${notification.message}</p>` }) });
  }
}, { connection: redis, concurrency: 30 });
