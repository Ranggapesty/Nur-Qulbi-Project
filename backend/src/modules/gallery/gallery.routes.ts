import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { uploadLimiter } from "../../middlewares/rateLimiter";
import { uploadImage } from "../../middlewares/upload";
import * as galleryController from "./gallery.controller";

const router = Router();

router.get("/", galleryController.list);
router.post("/", requireAuth, uploadLimiter, uploadImage("image"), galleryController.create);
router.put("/:id", requireAuth, uploadLimiter, uploadImage("image"), galleryController.update);
router.delete("/:id", requireAuth, galleryController.remove);

export default router;
