import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { normalizeMerchant } from "../utils.js";

const schema = z.object({
  merchant: z.string().min(2).max(150),
  amountCents: z.number().int().positive(),
  currency: z.string().length(3).default("INR"),
  category: z.string().max(50).default("Other"),
  transactionDate: z.coerce.date(),
  subscriptionId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function listTransactions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

    const where: any = { userId: req.user!.userId };

    if (typeof req.query.search === "string") {
      where.merchant = {
        contains: req.query.search,
        mode: "insensitive",
      };
    }

    const [data, total] = await prisma.$transaction([
      prisma.transaction.findMany({
        where,
        orderBy: { transactionDate: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    return res.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        hasNext: page * limit < total,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function createTransaction(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = schema.parse(req.body);
    const data = await prisma.transaction.create({
      data: {
        ...input,
        userId: req.user!.userId,
        normalizedMerchant: normalizeMerchant(input.merchant),
      },
    });

    return res.status(201).json({
      success: true,
      data,
    });
  } catch (e) {
    next(e);
  }
}
