import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { uploadLimiter } from "../../middlewares/rateLimiter";
import { uploadImage } from "../../middlewares/upload";
import * as contentController from "./content.controller";

const router = Router();

router.get("/", contentController.get);
router.put("/", requireAuth, contentController.update);
router.post(
  "/owner-photo",
  requireAuth,
  uploadLimiter,
  uploadImage("image"),
  contentController.uploadOwnerPhoto
);

export default router;
