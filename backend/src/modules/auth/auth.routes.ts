import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { loginLimiter } from "../../middlewares/rateLimiter";
import * as authController from "./auth.controller";

const router = Router();

router.post("/login", loginLimiter, authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.me);

export default router;
