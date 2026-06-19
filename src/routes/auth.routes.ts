import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { registerSchema, loginSchema, verifyEmailSchema } from "../validations/auth.validation";
import { asyncHandler } from "../utils/asyncHandler";
import { authLimiter } from "../middleware/rateLimit.middleware";

const router = Router();
router.use(authLimiter);

router.post("/register", validate(registerSchema), asyncHandler(AuthController.register));
router.post("/login", validate(loginSchema), asyncHandler(AuthController.login));
router.post("/verify-email", validate(verifyEmailSchema), asyncHandler(AuthController.verifyEmail));
router.post("/refresh", asyncHandler(AuthController.refresh));
router.post("/logout", protect, asyncHandler(AuthController.logout));

export default router;