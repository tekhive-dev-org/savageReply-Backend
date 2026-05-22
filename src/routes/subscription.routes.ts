import { Router } from "express";
import { SubscriptionController } from "../controllers/subscription.controller";
import { protect } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { generalLimiter } from "../middleware/rateLimit.middleware";

const router = Router();
router.use(generalLimiter);

router.get("/me", protect, asyncHandler(SubscriptionController.getSubscription));
router.post("/upgrade", protect, asyncHandler(SubscriptionController.upgradeToPro));
router.post("/cancel", protect, asyncHandler(SubscriptionController.cancelSubscription));


export default router;