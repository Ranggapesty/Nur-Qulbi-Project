import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { loginLimiter, passwordResetLimiter } from "../../middlewares/rateLimiter";
import * as authController from "./auth.controller";

const router = Router();

router.post("/login", loginLimiter, authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.me);
router.post("/reset-request", passwordResetLimiter, authController.requestReset);
router.post("/reset-verify", passwordResetLimiter, authController.verifyReset);
router.post("/reset-confirm", passwordResetLimiter, authController.confirmReset);
router.post("/change-password", requireAuth, passwordResetLimiter, authController.changePassword);

export default router;
