import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Feedback from "../models/Feedback.js";
import LabOrder from "../models/LabOrder.js";
import Medicine from "../models/Medicine.js";
import FAQ from "../models/FAQ.js";
import Department from "../models/Department.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const getAdminStats = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    users, doctors, patients, departments, appointmentsToday,
    appointmentsMonth, feedback, labOrders, medicines, faqs,
  ] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments({ isActive: true }),
    Patient.countDocuments({ isActive: true }),
    Department.countDocuments({ isActive: true }),
    Appointment.countDocuments({ date: { $gte: today } }),
    Appointment.countDocuments({ createdAt: { $gte: monthStart } }),
    Feedback.countDocuments(),
    LabOrder.countDocuments(),
    Medicine.countDocuments({ isAvailable: true }),
    FAQ.countDocuments({ isActive: true }),
  ]);

  const revenueDemo = appointmentsMonth * 850;

  res.json({
    statistics: {
      users, doctors, patients, departments,
      appointmentsToday, appointmentsMonth, feedback,
      labOrders, medicines, faqs, revenueDemo,
    },
    aiAnalytics: {
      topCategories: ["appointments", "doctors", "emergency", "insurance", "lab"],
      avgResponseConfidence: 0.87,
      queriesThisMonth: Math.floor(appointmentsMonth * 2.5),
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [{ name: regex(search) }, { email: regex(search) }];

  const [users, total] = await Promise.all([
    User.find(filter).select("-password").skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);
  paginatedResponse(res, users, total, page, limit);
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select("-password");
  res.json({ user });
});

function regex(q) {
  return { $regex: q, $options: "i" };
}
