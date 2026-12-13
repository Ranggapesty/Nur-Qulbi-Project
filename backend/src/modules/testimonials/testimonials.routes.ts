import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { upload } from "../../middlewares/upload";
import * as testimonialsController from "./testimonials.controller";

const router = Router();

router.get("/", testimonialsController.list);
router.get("/admin", requireAuth, testimonialsController.adminList);
router.post("/", requireAuth, upload.single("photo"), testimonialsController.create);
router.put("/:id", requireAuth, upload.single("photo"), testimonialsController.update);
router.delete("/:id", requireAuth, testimonialsController.remove);

export default router;
