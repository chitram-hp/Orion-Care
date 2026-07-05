import Feedback from "../models/Feedback.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { notifyAdmins } from "../utils/notifications.js";

export const submitFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.create({
    ...req.body,
    user: req.user?._id,
    name: req.body.name || req.user?.name,
    email: req.body.email || req.user?.email,
  });

  await notifyAdmins("New Feedback", `${feedback.type}: ${feedback.comment?.slice(0, 80) || "Rating submitted"}`, "feedback");

  res.status(201).json({ feedback });
});

export const listFeedback = asyncHandler(async (req, res) => {
  const { type, status, department } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (department) filter.department = department;

  const [feedbacks, total] = await Promise.all([
    Feedback.find(filter).populate("user", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Feedback.countDocuments(filter),
  ]);
  paginatedResponse(res, feedbacks, total, page, limit);
});

export const updateFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ feedback });
});

export const deleteFeedback = asyncHandler(async (req, res) => {
  await Feedback.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});
