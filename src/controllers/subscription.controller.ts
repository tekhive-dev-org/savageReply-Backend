import { Request, Response } from "express";
import { SubscriptionService } from "../services/subscription.service";
import { AuthRequest } from "../middleware/auth.middleware";


export class SubscriptionController {
  static async upgradeToPro(
    req: AuthRequest,
    res: Response
  ) {
    const userId = req.user.id;

    const subscription =
      await SubscriptionService.upgradeToPro(
        userId
      );

    return res.status(200).json({
      success: true,
      message: "Subscription upgraded to PRO",
      data: subscription,
    });
  }

  static async cancelSubscription(
    req: AuthRequest,
    res: Response
  ) {
    const userId = req.user.id;

    await SubscriptionService.cancelSubscription(
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Subscription cancelled",
    });
  }

  static async getSubscription(
    req: AuthRequest,
    res: Response
  ) {
    const userId = req.user.id;

    const subscription =
      await SubscriptionService.getUserSubscription(
        userId
      );

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  }
}