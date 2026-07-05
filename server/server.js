import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";

import { connectDB } from "./config/db.js";
import { ensureDemoUsers } from "./utils/demoUsers.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import labRoutes from "./routes/labRoutes.js";
import pharmacyRoutes from "./routes/pharmacyRoutes.js";
import bloodBankRoutes from "./routes/bloodBankRoutes.js";
import insuranceRoutes from "./routes/insuranceRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import faqRoutes from "./routes/faqRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportsRoutes from "./routes/reportsRoutes.js";

import mongoose from "mongoose";

const app = express();

if (!process.env.JWT_SECRET) {
  console.error("[server] FATAL: JWT_SECRET is not set in .env");
  process.exit(1);
}

await connectDB();

try {
  await ensureDemoUsers({ verbose: process.env.NODE_ENV !== "production" });
} catch (err) {
  console.warn("[demo] Could not ensure demo accounts:", err.message);
}

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(mongoSanitize());
app.use(xss());
app.use(morgan("dev"));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: true, legacyHeaders: false });
app.use("/api", limiter);

const chatLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, message: { message: "Too many chat requests, please slow down." } });
app.use("/api/chat", chatLimiter);

app.get("/api/health", async (req, res) => {
  const dbOk = mongoose.connection.readyState === 1;
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? "ok" : "degraded",
    version: "2.1.0",
    database: dbOk ? "connected" : "disconnected",
    openai: Boolean(process.env.OPENAI_API_KEY),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/hospital", hospitalRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/lab", labRoutes);
app.use("/api/pharmacy", pharmacyRoutes);
app.use("/api/blood-bank", bloodBankRoutes);
app.use("/api/insurance", insuranceRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportsRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`[server] Hospital Platform API running on port ${PORT}`));
