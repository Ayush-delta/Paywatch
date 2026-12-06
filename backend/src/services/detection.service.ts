import { prisma } from "../config/db.js";
import { normalizeMerchant } from "../utils.js";

export async function detectRecurringCandidates(userId: string) {
  const since = new Date();
  since.setFullYear(since.getFullYear() - 1);

  const txs = await prisma.transaction.findMany({
    where: { userId, transactionDate: { gte: since } },
    orderBy: { transactionDate: "asc" },
    take: 20000,
  });

  const groups = new Map<string, typeof txs>();
  for (const tx of txs) {
    const key = tx.normalizedMerchant || normalizeMerchant(tx.merchant);
    const list = groups.get(key) || [];
    list.push(tx);
    groups.set(key, list);
  }

  const candidates: any[] = [];
  for (const [merchant, rows] of groups) {
    if (rows.length < 3) continue;

    const intervals: number[] = [];
    for (let i = 1; i < rows.length; i++) {
      intervals.push(
        (rows[i].transactionDate.getTime() - rows[i - 1].transactionDate.getTime()) /
          86400000
      );
    }

    const average = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const intervalTargets = [7, 30, 90, 365];
    const nearest = intervalTargets.reduce(
      (best, target) => Math.min(best, Math.abs(average - target)),
      Number.POSITIVE_INFINITY
    );
    const intervalScore = Math.max(0, 100 - nearest * 3);

    const amountMean = rows.reduce((a, r) => a + r.amountCents, 0) / rows.length;
    const amountVariance =
      rows.reduce((a, r) => a + Math.abs(r.amountCents - amountMean), 0) /
      rows.length;
    const amountScore = Math.max(
      0,
      100 - (amountVariance / Math.max(1, amountMean)) * 200
    );

    const merchantScore =
      rows
        .map((r) => (normalizeMerchant(r.merchant) === merchant ? 100 : 80))
        .reduce((a, b) => a + b, 0) / rows.length;

    const score = Math.round(
      intervalScore * 0.45 + amountScore * 0.35 + merchantScore * 0.2
    );

    if (score < 70) continue;

    const last = rows[rows.length - 1];
    const frequency =
      average <= 10
        ? "weekly"
        : average <= 45
        ? "monthly"
        : average <= 120
        ? "quarterly"
        : "yearly";

    candidates.push({
      merchant: rows[rows.length - 1].merchant,
      normalizedMerchant: merchant,
      category: last.category,
      averageAmountCents: Math.round(amountMean),
      frequency,
      confidence: Math.min(99, score),
      occurrences: rows.length,
      lastTransactionDate: last.transactionDate,
    });
  }

  return candidates.sort((a, b) => b.confidence - a.confidence).slice(0, 50);
}

export async function saveRecurringScores(userId: string) {
  const candidates = await detectRecurringCandidates(userId);
  for (const c of candidates) {
    await prisma.transaction.updateMany({
      where: { userId, normalizedMerchant: c.normalizedMerchant },
      data: { recurringScore: c.confidence },
    });
  }
  return candidates;
}
