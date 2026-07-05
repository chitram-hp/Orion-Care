import Department from "../models/Department.js";
import Doctor from "../models/Doctor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listDepartments = asyncHandler(async (req, res) => {
  const { search, floor } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };
  if (floor) filter.floor = floor;
  if (search) filter.name = { $regex: search, $options: "i" };

  const [departments, total] = await Promise.all([
    Department.find(filter).populate("headDoctor", "name specialty").skip(skip).limit(limit).sort({ name: 1 }),
    Department.countDocuments(filter),
  ]);
  paginatedResponse(res, departments, total, page, limit);
});

export const getDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).populate("headDoctor");
  if (!department) return res.status(404).json({ message: "Department not found" });
  const doctors = await Doctor.find({ department: department.name, isActive: true });
  res.json({ department, doctors });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create(req.body);
  await syncToVector("departments", department);
  res.status(201).json({ department });
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!department) return res.status(404).json({ message: "Department not found" });
  await syncToVector("departments", department);
  res.json({ department });
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!department) return res.status(404).json({ message: "Department not found" });
  await syncToVector("departments", department, true);
  res.json({ success: true });
});
