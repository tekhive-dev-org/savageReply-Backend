import { Router } from "express";

import { protect } from "../middleware/auth.middleware";

import { ConversationController } from "../controllers/conversation.controller";
import { aiLimiter } from "../middleware/rateLimit.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.post(
  "/",
  aiLimiter,
  protect,
  asyncHandler(ConversationController.createConversation)
);

router.get(
  "/:conversationId",
  aiLimiter,
  protect,
  asyncHandler(ConversationController.getConversation)
);

router.post(
  "/:conversationId/messages",
  aiLimiter,
  protect,
  asyncHandler(ConversationController.addMessage)
);

router.get(
  "/",
  aiLimiter,
  protect,
  asyncHandler(ConversationController.getUserConversations)
);

export default router;