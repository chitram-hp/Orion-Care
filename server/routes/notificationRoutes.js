import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { listNotifications, markRead, markAllRead, sendMockSms } from "../controllers/notificationController.js";

const router = Router();
router.use(protect);
router.get("/", listNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);
router.post("/sms-mock", sendMockSms);
export default router;
