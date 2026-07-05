import Notification from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ notifications });
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: "Notification not found" });
  res.json({ success: true, notification });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true });
});

export const sendMockSms = asyncHandler(async (req, res) => {
  const { phone, message } = req.body;
  const notification = await Notification.create({
    user: req.user._id,
    title: "SMS Sent (Mock)",
    message: `To ${phone}: ${message}`,
    type: "sms_mock",
    metadata: { phone, message, mock: true },
  });
  res.json({ success: true, notification, note: "SMS mock — no actual SMS sent" });
});
