import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import * as contentController from "./content.controller";

const router = Router();

router.get("/", contentController.get);
router.put("/", requireAuth, contentController.update);

export default router;
