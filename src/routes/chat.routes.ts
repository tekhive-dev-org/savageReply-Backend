import { Router } from "express";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.get("/", protect, async (req, res) => {
  res.json({ message: "Protected chats route" });
});

export default router;