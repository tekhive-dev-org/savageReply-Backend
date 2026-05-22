import prisma  from "../database/prisma";
import { AppError } from "../utils/AppError";


export class SubscriptionService {

  static async upgradeToPro(userId: string) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    await prisma.user.update({ where: { id: userId }, data: { plan: "PRO" } });

    const subscription = await prisma.subscription.upsert({ where: { userId },
                                        update: { plan: "PRO", status: "ACTIVE", startDate, endDate },
                                        create: { userId, plan: "PRO", status: "ACTIVE", startDate, endDate } });
    return subscription;
  }

  static async cancelSubscription(userId: string) {
    await prisma.subscription.update({ where: { userId }, data: { status: "CANCELLED" } });

    await prisma.user.update({ where: { id: userId }, data: { plan: "FREE" } });

    return true;
  }

  static async getUserSubscription(userId: string) {
    return prisma.subscription.findUnique({ where: { userId } });
  }
}