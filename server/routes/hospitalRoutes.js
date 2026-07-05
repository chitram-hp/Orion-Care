import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  getHospitalInfo,
  updateHospitalInfo,
  addHospitalImage,
  deleteHospitalImage,
} from "../controllers/hospitalController.js";

const router = Router();
router.get("/", getHospitalInfo);
router.put("/", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), updateHospitalInfo);
router.post("/images", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), addHospitalImage);
router.delete("/images/:imageUrl", protect, authorize(PERMISSIONS.HOSPITAL_WRITE), deleteHospitalImage);
export default router;
