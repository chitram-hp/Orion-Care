import LabTest from "../models/LabTest.js";
import LabOrder from "../models/LabOrder.js";
import Patient from "../models/Patient.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { createNotification } from "../utils/notifications.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listTests = asyncHandler(async (req, res) => {
  const { search, category, maxPrice } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };
  if (search) filter.name = { $regex: search, $options: "i" };

  const [tests, total] = await Promise.all([
    LabTest.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    LabTest.countDocuments(filter),
  ]);
  paginatedResponse(res, tests, total, page, limit);
});

export const createTest = asyncHandler(async (req, res) => {
  const test = await LabTest.create(req.body);
  await syncToVector("lab", test);
  res.status(201).json({ test });
});

export const updateTest = asyncHandler(async (req, res) => {
  const test = await LabTest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await syncToVector("lab", test);
  res.json({ test });
});

export const deleteTest = asyncHandler(async (req, res) => {
  const test = await LabTest.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  await syncToVector("lab", test, true);
  res.json({ success: true });
});

export const bookLabTest = asyncHandler(async (req, res) => {
  const { patientId, testIds } = req.body;
  const patient = await Patient.findById(patientId);
  if (!patient) return res.status(404).json({ message: "Patient not found" });

  const tests = await LabTest.find({ _id: { $in: testIds } });
  const totalPrice = tests.reduce((sum, t) => sum + t.price, 0);

  const order = await LabOrder.create({
    patient: patient._id,
    user: req.user._id,
    tests: testIds,
    testNames: tests.map((t) => t.name),
    totalPrice,
    status: "pending",
  });

  await createNotification({
    user: req.user._id,
    title: "Lab Test Booked",
    message: `${tests.length} test(s) booked. Total: ₹${totalPrice}`,
    type: "report",
  });

  res.status(201).json({ order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = getPagination(req);
  const filter = {};
  if (status) filter.status = status;

  // Patients only see their own lab orders
  const role = req.user?.role;
  if (role === "patient") {
    filter.user = req.user._id;
  }

  const [orders, total] = await Promise.all([
    LabOrder.find(filter)
      .populate("patient", "name patientId")
      .populate("tests", "name price")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    LabOrder.countDocuments(filter),
  ]);
  paginatedResponse(res, orders, total, page, limit);
});

export const updateOrder = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.status === "completed") updates.completedAt = new Date();

  const order = await LabOrder.findByIdAndUpdate(req.params.id, updates, { new: true })
    .populate("patient", "name");

  if (order?.user && updates.status === "completed") {
    await createNotification({
      user: order.user,
      title: "Lab Report Ready",
      message: `Your lab report for ${order.testNames?.join(", ")} is ready for download.`,
      type: "report",
    });
  }

  res.json({ order });
});

export const uploadLabReport = asyncHandler(async (req, res) => {
  const { reportUrl, reportTitle } = req.body;
  const order = await LabOrder.findByIdAndUpdate(
    req.params.id,
    { reportUrl, reportTitle, status: "completed", completedAt: new Date() },
    { new: true }
  );
  res.json({ order });
});
