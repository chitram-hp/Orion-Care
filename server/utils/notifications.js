import Notification from "../models/Notification.js";

export async function createNotification({ user, title, message, type = "info", metadata }) {
  if (!user) return null;
  return Notification.create({ user, title, message, type, metadata });
}

export async function notifyAdmins(title, message, type = "info") {
  const User = (await import("../models/User.js")).default;
  const { ROLES } = await import("../config/roles.js");
  const admins = await User.find({ role: ROLES.ADMINISTRATOR }).select("_id");
  return Promise.all(
    admins.map((a) => createNotification({ user: a._id, title, message, type }))
  );
}
