import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listBloodStock,
  updateBloodStock,
  createBloodRequest,
  listBloodRequests,
  updateBloodRequest,
  getDonationInfo,
} from "../controllers/bloodBankController.js";

const router = Router();
router.get("/", listBloodStock);
router.get("/donation-info", getDonationInfo);
router.post("/requests", protect, createBloodRequest);
router.get("/requests", protect, authorize(PERMISSIONS.BLOOD_BANK_READ), listBloodRequests);
router.put("/stock", protect, authorize(PERMISSIONS.BLOOD_BANK_WRITE), updateBloodStock);
router.put("/requests/:id", protect, authorize(PERMISSIONS.BLOOD_BANK_WRITE), updateBloodRequest);
export default router;
