import express from "express";
import { submitContact, getContactMessages } from "../controllers/contactController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const router = express.Router();

router.post("/",      submitContact);
router.get("/",       protect, adminOnly, getContactMessages);

export default router;
