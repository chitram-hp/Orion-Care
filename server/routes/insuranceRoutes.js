import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listInsurance,
  getInsurance,
  createInsurance,
  updateInsurance,
  deleteInsurance,
} from "../controllers/insuranceController.js";

const router = Router();
router.get("/", listInsurance);
router.get("/:id", getInsurance);
router.post("/", protect, authorize(PERMISSIONS.INSURANCE_WRITE), createInsurance);
router.put("/:id", protect, authorize(PERMISSIONS.INSURANCE_WRITE), updateInsurance);
router.delete("/:id", protect, authorize(PERMISSIONS.INSURANCE_WRITE), deleteInsurance);
export default router;
