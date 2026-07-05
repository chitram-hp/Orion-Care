import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Feedback from "../models/Feedback.js";
import Department from "../models/Department.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const generateReport = asyncHandler(async (req, res) => {
  const { type, from, to } = req.query;
  const dateFilter = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) dateFilter.$lte = new Date(to);
  const hasDateFilter = Object.keys(dateFilter).length > 0;
  const appointmentQuery = hasDateFilter ? { createdAt: dateFilter } : {};

  let data = {};
  switch (type) {
    case "appointments":
      data = {
        records: await Appointment.find(appointmentQuery)
          .populate("doctor", "name specialty")
          .populate("user", "name email")
          .limit(500),
        total: await Appointment.countDocuments(appointmentQuery),
      };
      break;
    case "doctors":
      data = { records: await Doctor.find({ isActive: true }), total: await Doctor.countDocuments({ isActive: true }) };
      break;
    case "patients":
      data = { records: await Patient.find({ isActive: true }).limit(500), total: await Patient.countDocuments({ isActive: true }) };
      break;
    case "feedback":
      data = { records: await Feedback.find().limit(500), total: await Feedback.countDocuments() };
      break;
    case "hospital":
      data = {
        departments: await Department.countDocuments({ isActive: true }),
        doctors: await Doctor.countDocuments({ isActive: true }),
        patients: await Patient.countDocuments({ isActive: true }),
        appointments: await Appointment.countDocuments(),
        feedback: await Feedback.countDocuments(),
      };
      break;
    default:
      return res.status(400).json({ message: "Invalid report type" });
  }

  res.json({ type, generatedAt: new Date(), format: req.query.format || "json", ...data });
});
