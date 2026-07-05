import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { adminOnly } from "../middlewares/auth.js";
import { getAdminStats, listUsers, updateUserRole } from "../controllers/adminController.js";

const router = Router();
router.use(protect, adminOnly);
router.get("/stats", getAdminStats);
router.get("/users", listUsers);
router.put("/users/:id/role", updateUserRole);
export default router;
