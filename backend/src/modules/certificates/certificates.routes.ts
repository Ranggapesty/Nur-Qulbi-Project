import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { upload } from "../../middlewares/upload";
import * as certificatesController from "./certificates.controller";

const router = Router();

router.get("/", certificatesController.list);
router.post("/", requireAuth, upload.single("image"), certificatesController.create);
router.put("/:id", requireAuth, upload.single("image"), certificatesController.update);
router.delete("/:id", requireAuth, certificatesController.remove);

export default router;
