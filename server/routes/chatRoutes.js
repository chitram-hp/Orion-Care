import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { chat, chatStream, getChatHistory, chatFeedback } from "../controllers/chatController.js";

const router = Router();
router.post("/", protect, chat);
router.post("/stream", protect, chatStream);
router.get("/history", protect, getChatHistory);
router.post("/feedback", protect, chatFeedback);
export default router;
