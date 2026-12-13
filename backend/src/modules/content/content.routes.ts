import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { upload } from "../../middlewares/upload";
import * as contentController from "./content.controller";

const router = Router();

router.get("/", contentController.get);
router.put("/", requireAuth, contentController.update);
router.post(
  "/owner-photo",
  requireAuth,
  upload.single("image"),
  contentController.uploadOwnerPhoto
);

export default router;
