import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  checkAvailability,
  exportMedicines,
} from "../controllers/pharmacyController.js";

const router = Router();
router.get("/", listMedicines);
router.get("/availability", checkAvailability);
router.get("/export", protect, authorize(PERMISSIONS.PHARMACY_READ), exportMedicines);
router.get("/:id", getMedicine);
router.post("/", protect, authorize(PERMISSIONS.PHARMACY_WRITE), createMedicine);
router.put("/:id", protect, authorize(PERMISSIONS.PHARMACY_WRITE), updateMedicine);
router.delete("/:id", protect, authorize(PERMISSIONS.PHARMACY_WRITE), deleteMedicine);
export default router;
