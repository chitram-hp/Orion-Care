import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listEmergencyServices,
  createEmergencyService,
  updateEmergencyService,
  deleteEmergencyService,
} from "../controllers/emergencyController.js";

const router = Router();
router.get("/", listEmergencyServices);
router.post("/", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), createEmergencyService);
router.put("/:id", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), updateEmergencyService);
router.delete("/:id", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), deleteEmergencyService);
export default router;
