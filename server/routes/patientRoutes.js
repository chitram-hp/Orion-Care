import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  uploadReport,
  exportPatients,
} from "../controllers/patientController.js";

const router = Router();
router.use(protect);
router.get("/", authorize(PERMISSIONS.PATIENTS_READ), listPatients);
router.get("/export", authorize(PERMISSIONS.PATIENTS_READ), exportPatients);
router.get("/:id", authorize(PERMISSIONS.PATIENTS_READ), getPatient);
router.post("/", authorize(PERMISSIONS.PATIENTS_WRITE), createPatient);
router.put("/:id", authorize(PERMISSIONS.PATIENTS_WRITE), updatePatient);
router.delete("/:id", authorize(PERMISSIONS.PATIENTS_WRITE), deletePatient);
router.post("/:id/reports", authorize(PERMISSIONS.PATIENTS_WRITE), uploadReport);
export default router;
