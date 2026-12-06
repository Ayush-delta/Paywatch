import { Queue, Worker } from "bullmq";
import { redis } from "../config/redis.js";
import { prisma } from "../config/db.js";

export const dunningQueue = new Queue("dunning-retries", {
  connection: redis,
});

export const initDunningWorker = () =>
  new Worker(
    "dunning-retries",
    async (job) => {
      const { subscriptionId, attemptNumber } = job.data;
      if (attemptNumber >= 3) {
        await prisma.subscription.updateMany({
          where: { id: subscriptionId },
          data: { status: "past_due" },
        });

        await prisma.subscriptionEvent.create({
          data: {
            subscriptionId,
            type: "past_due",
            newValue: { attemptNumber },
          },
        });
      }
    },
    {
      connection: redis,
      concurrency: 20,
    }
  );
