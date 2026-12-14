import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { uploadLimiter } from "../../middlewares/rateLimiter";
import { uploadImage } from "../../middlewares/upload";
import * as testimonialsController from "./testimonials.controller";

const router = Router();

router.get("/", testimonialsController.list);
router.get("/admin", requireAuth, testimonialsController.adminList);
router.post("/", requireAuth, uploadLimiter, uploadImage("photo"), testimonialsController.create);
router.put("/:id", requireAuth, uploadLimiter, uploadImage("photo"), testimonialsController.update);
router.delete("/:id", requireAuth, testimonialsController.remove);

export default router;
