import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { uploadLimiter } from "../../middlewares/rateLimiter";
import { uploadImage } from "../../middlewares/upload";
import * as certificatesController from "./certificates.controller";

const router = Router();

router.get("/", certificatesController.list);
router.post("/", requireAuth, uploadLimiter, uploadImage("image"), certificatesController.create);
router.put("/:id", requireAuth, uploadLimiter, uploadImage("image"), certificatesController.update);
router.delete("/:id", requireAuth, certificatesController.remove);

export default router;
