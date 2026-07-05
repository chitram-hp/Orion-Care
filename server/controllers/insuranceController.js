import Insurance from "../models/Insurance.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listInsurance = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };
  if (search) filter.provider = { $regex: search, $options: "i" };

  const [providers, total] = await Promise.all([
    Insurance.find(filter).skip(skip).limit(limit).sort({ provider: 1 }),
    Insurance.countDocuments(filter),
  ]);
  paginatedResponse(res, providers, total, page, limit);
});

export const getInsurance = asyncHandler(async (req, res) => {
  const provider = await Insurance.findById(req.params.id);
  if (!provider) return res.status(404).json({ message: "Insurance provider not found" });
  res.json({ provider });
});

export const createInsurance = asyncHandler(async (req, res) => {
  const provider = await Insurance.create(req.body);
  await syncToVector("insurance", provider);
  res.status(201).json({ provider });
});

export const updateInsurance = asyncHandler(async (req, res) => {
  const provider = await Insurance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await syncToVector("insurance", provider);
  res.json({ provider });
});

export const deleteInsurance = asyncHandler(async (req, res) => {
  const provider = await Insurance.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  await syncToVector("insurance", provider, true);
  res.json({ success: true });
});
