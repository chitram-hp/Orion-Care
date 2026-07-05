import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listTests,
  createTest,
  updateTest,
  deleteTest,
  bookLabTest,
  listOrders,
  updateOrder,
  uploadLabReport,
} from "../controllers/labController.js";

const router = Router();
router.get("/tests", listTests);
router.get("/orders", protect, authorize(PERMISSIONS.LAB_READ), listOrders);
router.post("/book", protect, authorize(PERMISSIONS.LAB_WRITE), bookLabTest);
router.post("/tests", protect, authorize(PERMISSIONS.LAB_MANAGE), createTest);
router.put("/tests/:id", protect, authorize(PERMISSIONS.LAB_MANAGE), updateTest);
router.delete("/tests/:id", protect, authorize(PERMISSIONS.LAB_MANAGE), deleteTest);
router.put("/orders/:id", protect, authorize(PERMISSIONS.LAB_MANAGE), updateOrder);
router.post("/orders/:id/report", protect, authorize(PERMISSIONS.LAB_MANAGE), uploadLabReport);
export default router;
