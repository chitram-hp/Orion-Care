import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Patient from "../models/Patient.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ROLES, ROLE_PERMISSIONS } from "../config/roles.js";
import { generatePatientId } from "../utils/patientId.js";

const ASSIGNABLE_ROLES = [ROLES.PATIENT];

export const publicUser = (user) => ({
  id: user._id?.toString() || user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  theme: user.theme,
  phone: user.phone || "",
  department: user.department || "",
  profilePhoto: user.profilePhoto || "",
  emailVerified: Boolean(user.emailVerified),
  isActive: user.isActive !== false,
  permissions: ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS[ROLES.GUEST] || [],
});

const signToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    algorithm: "HS256",
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) return res.status(409).json({ message: "Email already registered" });

  // Public registration is always patient — never accept client-supplied role
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    phone: phone?.trim(),
    role: ROLES.PATIENT,
  });

  const patientId = await generatePatientId();
  const patient = await Patient.create({
    user: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    patientId,
  });
  user.patientProfile = patient._id;
  await user.save();

  const token = signToken(user._id);
  res.status(201).json({ token, user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (!user.isActive) {
    return res.status(403).json({ message: "Account has been deactivated. Contact hospital administration." });
  }

  const token = signToken(user._id);
  res.json({ token, user: publicUser(user) });
});

/** Demo forgot-password — sends reset instructions (no real email in dev) */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  // Always return success to prevent email enumeration
  if (!user) {
    return res.json({
      message: "If an account exists with this email, password reset instructions have been sent.",
      demo: true,
    });
  }

  res.json({
    message: "Password reset instructions sent to your email.",
    demo: true,
    demoNote: "Demo mode: In production, a reset link would be emailed. Contact admin@citycare.com for assistance.",
    email: user.email,
  });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const user = req.user;
  if (!user?.isActive) {
    return res.status(403).json({ message: "Account deactivated" });
  }
  const token = signToken(user._id);
  res.json({ token, user: publicUser(user) });
});
