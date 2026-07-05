import Patient from "../models/Patient.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const listPatients = asyncHandler(async (req, res) => {
  const { search, bloodGroup, gender } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (gender) filter.gender = gender;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { patientId: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Patient.countDocuments(filter),
  ]);
  paginatedResponse(res, patients, total, page, limit);
});

export const getPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json({ patient });
});

export const createPatient = asyncHandler(async (req, res) => {
  const count = await Patient.countDocuments();
  const patientId = req.body.patientId || `PAT${String(count + 1).padStart(5, "0")}`;
  const patient = await Patient.create({ ...req.body, patientId, user: req.user?._id });
  res.status(201).json({ patient });
});

export const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json({ patient });
});

export const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json({ success: true });
});

export const uploadReport = asyncHandler(async (req, res) => {
  const { title, fileUrl } = req.body;
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  patient.reports.push({ title, fileUrl, uploadedBy: req.user._id });
  await patient.save();
  res.json({ patient });
});

export const exportPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.find({ isActive: true }).limit(1000);
  res.json({ patients, count: patients.length, exportedAt: new Date() });
});
