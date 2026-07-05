import { Router } from "express";
import { protect, optionalAuth } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import { listFaqs, createFaq, updateFaq, deleteFaq } from "../controllers/faqController.js";

const router = Router();
router.get("/", listFaqs);
router.post("/", protect, authorize(PERMISSIONS.FAQ_WRITE), createFaq);
router.put("/:id", protect, authorize(PERMISSIONS.FAQ_WRITE), updateFaq);
router.delete("/:id", protect, authorize(PERMISSIONS.FAQ_WRITE), deleteFaq);
export default router;
