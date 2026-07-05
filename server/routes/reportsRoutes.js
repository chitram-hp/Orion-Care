import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import { generateReport } from "../controllers/reportsController.js";

const router = Router();
router.use(protect, authorize(PERMISSIONS.REPORTS_READ));
router.get("/", generateReport);
export default router;
