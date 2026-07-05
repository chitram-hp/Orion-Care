import FAQ from "../models/FAQ.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listFaqs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { question: { $regex: search, $options: "i" } },
      { answer: { $regex: search, $options: "i" } },
    ];
  }

  const [faqs, total] = await Promise.all([
    FAQ.find(filter).sort({ priority: -1, createdAt: -1 }).skip(skip).limit(limit),
    FAQ.countDocuments(filter),
  ]);
  paginatedResponse(res, faqs, total, page, limit);
});

export const createFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.create(req.body);
  await syncToVector("faqs", faq);
  res.status(201).json({ faq });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await syncToVector("faqs", faq);
  res.json({ faq });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  await syncToVector("faqs", faq, true);
  res.json({ success: true });
});
