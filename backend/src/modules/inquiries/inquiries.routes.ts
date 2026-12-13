import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { inquiryLimiter } from "../../middlewares/rateLimiter";
import * as inquiriesController from "./inquiries.controller";

const router = Router();

// Public: prospective buyers submit interest
router.post("/", inquiryLimiter, inquiriesController.create);

// Admin: inbox management
router.get("/", requireAuth, inquiriesController.list);
router.patch("/:id", requireAuth, inquiriesController.updateStatus);
router.delete("/:id", requireAuth, inquiriesController.remove);

export default router;
