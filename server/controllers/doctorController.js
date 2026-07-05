import Doctor from "../models/Doctor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse, buildSort } from "../utils/pagination.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listDoctors = asyncHandler(async (req, res) => {
  const { department, search, specialty, gender, minExperience, maxFee, sortBy, order } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };

  if (department) filter.department = department;
  if (specialty) filter.specialty = { $regex: specialty, $options: "i" };
  if (gender) filter.gender = gender;
  if (minExperience) filter.experienceYears = { $gte: Number(minExperience) };
  if (maxFee) filter.consultationFee = { ...(filter.consultationFee || {}), $lte: Number(maxFee) };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { specialty: { $regex: search, $options: "i" } },
      { department: { $regex: search, $options: "i" } },
      { languages: { $regex: search, $options: "i" } },
    ];
  }

  const sort = buildSort(sortBy || "name", order || "asc");
  const [doctors, total] = await Promise.all([
    Doctor.find(filter).sort(sort).skip(skip).limit(limit),
    Doctor.countDocuments(filter),
  ]);
  paginatedResponse(res, doctors, total, page, limit);
});

export const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json({ doctor });
});

export const createDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.create(req.body);
  await syncToVector("doctors", doctor);
  res.status(201).json({ doctor });
});

export const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  await syncToVector("doctors", doctor);
  res.json({ doctor });
});

export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  await syncToVector("doctors", doctor, true);
  res.json({ success: true });
});

export const exportDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ isActive: true }).sort({ name: 1 });
  res.json({ doctors, exportedAt: new Date(), count: doctors.length });
});
