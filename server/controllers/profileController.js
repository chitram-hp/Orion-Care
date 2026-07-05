import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicUser } from "./authController.js";

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name) req.user.name = name.trim();
  if (phone !== undefined) req.user.phone = phone.trim();
  await req.user.save();
  res.json({ user: publicUser(req.user), message: "Profile updated" });
});

export const updateTheme = asyncHandler(async (req, res) => {
  const { theme } = req.body;
  if (!["light", "dark"].includes(theme)) {
    return res.status(400).json({ message: "Theme must be 'light' or 'dark'" });
  }
  req.user.theme = theme;
  await req.user.save();
  res.json({ theme: req.user.theme, user: publicUser(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Current and new password are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: "New password must be at least 6 characters" });
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: "Password updated successfully" });
});
