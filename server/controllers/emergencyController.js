import EmergencyService from "../models/EmergencyService.js";
import HospitalInfo from "../models/HospitalInfo.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listEmergencyServices = asyncHandler(async (req, res) => {
  const services = await EmergencyService.find().sort({ name: 1 });
  const hospital = await HospitalInfo.findOne();
  res.json({
    services,
    emergencyPhone: hospital?.emergencyPhone || "+91-1800-555-0199",
    ambulancePhone: hospital?.ambulancePhone || "+91-1800-555-0200",
    emergencyEntrance: "Ground Floor, Gate 2 — 24/7",
  });
});

export const createEmergencyService = asyncHandler(async (req, res) => {
  const service = await EmergencyService.create(req.body);
  res.status(201).json({ service });
});

export const updateEmergencyService = asyncHandler(async (req, res) => {
  const service = await EmergencyService.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ service });
});

export const deleteEmergencyService = asyncHandler(async (req, res) => {
  await EmergencyService.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});
