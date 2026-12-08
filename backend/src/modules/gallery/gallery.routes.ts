import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { upload } from "../../middlewares/upload";
import * as galleryController from "./gallery.controller";

const router = Router();

router.get("/", galleryController.list);
router.post("/", requireAuth, upload.single("image"), galleryController.create);
router.put("/:id", requireAuth, upload.single("image"), galleryController.update);
router.delete("/:id", requireAuth, galleryController.remove);

export default router;
