import { Router } from "express";
import { protect, optionalAuth } from "../middlewares/auth.js";
import { globalSearch } from "../controllers/searchController.js";

const router = Router();
router.get("/", optionalAuth, globalSearch);
export default router;
