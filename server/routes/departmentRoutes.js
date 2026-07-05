import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controllers/departmentController.js";

const router = Router();
router.get("/", listDepartments);
router.get("/:id", getDepartment);
router.post("/", protect, authorize(PERMISSIONS.DEPARTMENTS_WRITE), createDepartment);
router.put("/:id", protect, authorize(PERMISSIONS.DEPARTMENTS_WRITE), updateDepartment);
router.delete("/:id", protect, authorize(PERMISSIONS.DEPARTMENTS_WRITE), deleteDepartment);
export default router;
