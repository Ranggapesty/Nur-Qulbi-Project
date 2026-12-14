import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { uploadLimiter } from "../../middlewares/rateLimiter";
import { uploadImage } from "../../middlewares/upload";
import * as productsController from "./products.controller";

const router = Router();

// Public
router.get("/", productsController.list);
router.get("/catalog-version", productsController.catalogVersion);
router.get("/admin/list", requireAuth, productsController.listAll);
router.get("/:slug", productsController.detail);

// Admin
router.post("/", requireAuth, uploadLimiter, uploadImage("image"), productsController.create);
router.put("/:id", requireAuth, uploadLimiter, uploadImage("image"), productsController.update);
router.delete("/:id", requireAuth, productsController.remove);

export default router;
