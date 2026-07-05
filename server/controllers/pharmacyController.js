import Medicine from "../models/Medicine.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listMedicines = asyncHandler(async (req, res) => {
  const { search, category, prescriptionRequired, inStock } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isAvailable: true };
  if (category) filter.category = category;
  if (prescriptionRequired !== undefined) filter.prescriptionRequired = prescriptionRequired === "true";
  if (inStock === "true") filter.stock = { $gt: 0 };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { genericName: { $regex: search, $options: "i" } },
    ];
  }

  const [medicines, total] = await Promise.all([
    Medicine.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Medicine.countDocuments(filter),
  ]);
  paginatedResponse(res, medicines, total, page, limit);
});

export const getMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) return res.status(404).json({ message: "Medicine not found" });
  res.json({ medicine });
});

export const createMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.create(req.body);
  await syncToVector("pharmacy", medicine);
  res.status(201).json({ medicine });
});

export const updateMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await syncToVector("pharmacy", medicine);
  res.json({ medicine });
});

export const deleteMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findByIdAndUpdate(req.params.id, { isAvailable: false }, { new: true });
  await syncToVector("pharmacy", medicine, true);
  res.json({ success: true });
});

export const checkAvailability = asyncHandler(async (req, res) => {
  const { name } = req.query;
  if (!name?.trim()) {
    return res.status(400).json({ message: "Medicine name is required", medicines: [], available: false });
  }
  const medicines = await Medicine.find({
    $or: [
      { name: { $regex: name.trim(), $options: "i" } },
      { genericName: { $regex: name.trim(), $options: "i" } },
    ],
    isAvailable: true,
  });
  res.json({ medicines, available: medicines.some((m) => m.stock > 0) });
});

export const exportMedicines = asyncHandler(async (req, res) => {
  const medicines = await Medicine.find({ isAvailable: true });
  res.json({ medicines, count: medicines.length });
});
