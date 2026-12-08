import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { upload } from "../../middlewares/upload";
import * as productsController from "./products.controller";

const router = Router();

// Public
router.get("/", productsController.list);
router.get("/:slug", productsController.detail);

// Admin
router.post("/", requireAuth, upload.single("image"), productsController.create);
router.put("/:id", requireAuth, upload.single("image"), productsController.update);
router.delete("/:id", requireAuth, productsController.remove);

export default router;
