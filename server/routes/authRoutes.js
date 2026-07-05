import { Router } from "express";
import { register, login, forgotPassword, refreshToken } from "../controllers/authController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/refresh", protect, refreshToken);
export default router;
