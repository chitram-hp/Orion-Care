import { Router } from "express";
import { protect, optionalAuth } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import { submitFeedback, listFeedback, updateFeedback, deleteFeedback } from "../controllers/feedbackController.js";

const router = Router();
router.post("/", optionalAuth, submitFeedback);
router.get("/", protect, authorize(PERMISSIONS.FEEDBACK_READ), listFeedback);
router.put("/:id", protect, authorize(PERMISSIONS.FEEDBACK_WRITE), updateFeedback);
router.delete("/:id", protect, authorize(PERMISSIONS.ADMIN_WRITE), deleteFeedback);
export default router;
