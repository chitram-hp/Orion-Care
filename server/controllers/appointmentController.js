import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { createNotification, notifyAdmins } from "../utils/notifications.js";
import { ROLES, normalizeRole } from "../config/roles.js";
import { generatePatientId } from "../utils/patientId.js";
import {
  parseAppointmentDate,
  getAvailableSlots,
  isSlotAvailable,
  DEFAULT_SLOTS,
  dayRange,
} from "../utils/appointmentSlots.js";

const VALID_STATUSES = ["pending", "approved", "rejected", "cancelled", "completed", "rescheduled"];

function buildAppointmentFilter(req) {
  const { status, doctor, department, date, from, to } = req.query;
  const filter = {};
  const role = normalizeRole(req.user?.role);

  if (role === ROLES.PATIENT) filter.user = req.user._id;
  if (status) filter.status = status;
  if (doctor) filter.doctor = doctor;
  if (department) filter.department = department;
  if (date) {
    const { start, end } = dayRange(parseAppointmentDate(date));
    filter.date = { $gte: start, $lt: end };
  }
  if (from || to) {
    filter.date = filter.date || {};
    if (from) filter.date.$gte = parseAppointmentDate(from);
    if (to) filter.date.$lte = parseAppointmentDate(to);
  }
  return filter;
}

export const listAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req);
  const filter = buildAppointmentFilter(req);
  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate("doctor", "name specialty department consultationFee")
      .populate("user", "name email phone")
      .populate("patient", "name patientId")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);
  paginatedResponse(res, appointments, total, page, limit);
});

export const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate("doctor", "name specialty department consultationFee roomNumber")
    .populate("user", "name email phone")
    .populate("patient", "name patientId");
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  const role = normalizeRole(req.user.role);
  if (role === ROLES.PATIENT && String(appointment.user._id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not authorized to view this appointment" });
  }
  res.json({ appointment });
});

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctor: doctorId, date, slotTime, reason, consultationType } = req.body;

  if (!doctorId || !date || !slotTime) {
    return res.status(400).json({ message: "Doctor, date, and slot time are required" });
  }
  if (!DEFAULT_SLOTS.includes(slotTime)) {
    return res.status(400).json({ message: "Invalid slot time", availableSlots: DEFAULT_SLOTS });
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isActive) return res.status(404).json({ message: "Doctor not found" });

  const appointmentDate = parseAppointmentDate(date);
  const slotFree = await isSlotAvailable(doctor._id, appointmentDate, slotTime);
  if (!slotFree) {
    const { availableSlots } = await getAvailableSlots(doctor._id, appointmentDate);
    return res.status(409).json({ message: "Slot already booked", availableSlots });
  }

  let patient = await Patient.findOne({ user: req.user._id });
  if (!patient) {
    patient = await Patient.create({
      user: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      patientId: await generatePatientId(),
    });
    req.user.patientProfile = patient._id;
    await req.user.save();
  }

  const appointment = await Appointment.create({
    user: req.user._id,
    patient: patient._id,
    doctor: doctor._id,
    department: doctor.department,
    date: appointmentDate,
    slotTime,
    reason: reason?.trim(),
    consultationType: consultationType === "teleconsultation" ? "teleconsultation" : "in-person",
    status: "pending",
  });

  await createNotification({
    user: req.user._id,
    title: "Appointment Booked",
    message: `Your appointment with ${doctor.name} on ${appointmentDate.toLocaleDateString()} at ${slotTime} is pending approval.`,
    type: "appointment",
    metadata: { appointmentId: appointment._id },
  });
  await notifyAdmins("New Appointment", `Appointment booked with ${doctor.name}`, "appointment");

  const populated = await Appointment.findById(appointment._id)
    .populate("doctor", "name specialty department")
    .populate("patient", "name patientId");

  res.status(201).json({ appointment: populated, message: "Appointment booked successfully" });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${VALID_STATUSES.join(", ")}` });
  }

  const appointment = await Appointment.findById(req.params.id).populate("doctor", "name");
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  appointment.status = status;
  if (notes) appointment.notes = notes;
  appointment.approvedBy = req.user._id;
  await appointment.save();

  await createNotification({
    user: appointment.user,
    title: `Appointment ${status}`,
    message: `Your appointment with ${appointment.doctor?.name} has been ${status}.`,
    type: "appointment",
  });

  res.json({ appointment });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  const role = normalizeRole(req.user.role);
  if (role === ROLES.PATIENT && String(appointment.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not authorized" });
  }
  if (["cancelled", "completed"].includes(appointment.status)) {
    return res.status(400).json({ message: `Cannot cancel a ${appointment.status} appointment` });
  }

  appointment.status = "cancelled";
  await appointment.save();

  await createNotification({
    user: appointment.user,
    title: "Appointment Cancelled",
    message: "Your appointment has been cancelled.",
    type: "appointment",
  });

  res.json({ appointment, message: "Appointment cancelled" });
});

export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { date, slotTime } = req.body;
  if (!date || !slotTime) return res.status(400).json({ message: "Date and slot time are required" });

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });

  const role = normalizeRole(req.user.role);
  if (role === ROLES.PATIENT && String(appointment.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not authorized" });
  }

  const newDate = parseAppointmentDate(date);
  const slotFree = await isSlotAvailable(appointment.doctor, newDate, slotTime);
  if (!slotFree) {
    const { availableSlots } = await getAvailableSlots(appointment.doctor, newDate);
    return res.status(409).json({ message: "Slot not available", availableSlots });
  }

  appointment.date = newDate;
  appointment.slotTime = slotTime;
  appointment.status = "rescheduled";
  await appointment.save();

  await createNotification({
    user: appointment.user,
    title: "Appointment Rescheduled",
    message: `Your appointment has been rescheduled to ${newDate.toLocaleDateString()} at ${slotTime}.`,
    type: "appointment",
  });

  res.json({ appointment, message: "Appointment rescheduled" });
});

export const getDoctorAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.doctorId);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  const date = parseAppointmentDate(req.query.date || new Date().toISOString().slice(0, 10));
  const { availableSlots, bookedSlots } = await getAvailableSlots(doctor._id, date);

  res.json({
    doctor: { id: doctor._id, name: doctor.name, department: doctor.department, schedule: doctor.schedule },
    date: date.toISOString().slice(0, 10),
    availableSlots,
    bookedSlots,
  });
});

export const getCalendar = asyncHandler(async (req, res) => {
  const now = new Date();
  const year = Number(req.query.year) || now.getFullYear();
  const month = req.query.month ? Number(req.query.month) - 1 : now.getMonth(); // 1-based month in query

  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 1);

  const filter = buildAppointmentFilter(req);
  filter.date = { $gte: start, $lt: end };

  const appointments = await Appointment.find(filter)
    .populate("doctor", "name specialty")
    .sort({ date: 1 });

  res.json({ appointments, month: month + 1, year });
});
