import BloodStock from "../models/BloodStock.js";
import BloodRequest from "../models/BloodRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncToVector } from "../utils/vectorSync.js";

export const listBloodStock = asyncHandler(async (req, res) => {
  const stock = await BloodStock.find().sort({ bloodGroup: 1 });
  res.json({ stock });
});

export const updateBloodStock = asyncHandler(async (req, res) => {
  const { bloodGroup, units } = req.body;
  const stock = await BloodStock.findOneAndUpdate(
    { bloodGroup },
    { units, lastUpdated: new Date() },
    { new: true, upsert: true }
  );
  await syncToVector("blood", stock);
  res.json({ stock });
});

export const createBloodRequest = asyncHandler(async (req, res) => {
  const request = await BloodRequest.create({ ...req.body, requestedBy: req.user?._id });
  res.status(201).json({ request });
});

export const listBloodRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const requests = await BloodRequest.find(filter).sort({ createdAt: -1 });
  res.json({ requests });
});

export const updateBloodRequest = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ request });
});

export const getDonationInfo = asyncHandler(async (req, res) => {
  const stock = await BloodStock.findOne();
  res.json({
    donationTimings: stock?.donationTimings || "Mon-Sat 9:00 AM - 5:00 PM",
    contactExtension: stock?.contactExtension || "220",
    eligibility: [
      "Age 18-65 years",
      "Weight above 50 kg",
      "No recent illness or medication",
      "Bring valid ID proof",
    ],
    location: "Ground Floor, Block B — Blood Bank",
  });
});
