import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  exportDoctors,
} from "../controllers/doctorController.js";

const router = Router();
router.get("/", listDoctors);
router.get("/export", protect, authorize(PERMISSIONS.DOCTORS_READ), exportDoctors);
router.get("/:id", getDoctor);
router.post("/", protect, authorize(PERMISSIONS.DOCTORS_WRITE), createDoctor);
router.put("/:id", protect, authorize(PERMISSIONS.DOCTORS_WRITE), updateDoctor);
router.delete("/:id", protect, authorize(PERMISSIONS.DOCTORS_WRITE), deleteDoctor);
export default router;
