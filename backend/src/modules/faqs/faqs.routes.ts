import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import * as faqsController from "./faqs.controller";

const router = Router();

router.get("/", faqsController.list);
router.post("/", requireAuth, faqsController.create);
router.put("/:id", requireAuth, faqsController.update);
router.delete("/:id", requireAuth, faqsController.remove);

export default router;
