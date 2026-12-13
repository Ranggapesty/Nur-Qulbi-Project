import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import * as timelineController from "./timeline.controller";

const router = Router();

router.get("/", timelineController.list);
router.post("/", requireAuth, timelineController.create);
router.put("/:id", requireAuth, timelineController.update);
router.delete("/:id", requireAuth, timelineController.remove);

export default router;
