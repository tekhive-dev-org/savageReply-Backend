import cron from "node-cron";
import prisma  from "../database/prisma";

export const subscriptionCron = cron.createTask("0 0 * * *", async () => {
      const now = new Date();

      const expiredSubscriptions =
        await prisma.subscription.findMany({
          where: {
            status: "ACTIVE",
            endDate: {
              lt: now,
            },
          },
        });

      for (const sub of expiredSubscriptions) {
        await prisma.subscription.update({
          where: {
            id: sub.id,
          },

          data: {
            status: "EXPIRED",
          },
        });

        await prisma.user.update({
          where: {
            id: sub.userId,
          },

          data: {
            plan: "FREE",
          },
        });
      }

      console.log("Expired subscriptions processed");
  }
);