import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { getProfile, updateProfile, updateTheme, changePassword } from "../controllers/profileController.js";

const router = Router();
router.get("/", protect, getProfile);
router.put("/", protect, updateProfile);
router.put("/theme", protect, updateTheme);
router.put("/password", protect, changePassword);
export default router;
