import { prisma } from "../config/db.js";

export class LedgerService {
  static async recordInvoicePayment(invoiceId: string, amountCents: number) {
    return prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: "paid" },
      });

      const debitEntry = await tx.ledgerEntry.create({
        data: {
          invoiceId,
          accountType: "cash",
          direction: "debit",
          amountCents,
        },
      });

      const creditEntry = await tx.ledgerEntry.create({
        data: {
          invoiceId,
          accountType: "revenue",
          direction: "credit",
          amountCents,
        },
      });

      return { invoice, entries: [debitEntry, creditEntry] };
    });
  }
}
