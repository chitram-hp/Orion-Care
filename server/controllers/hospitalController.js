import HospitalInfo from "../models/HospitalInfo.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { syncToVector } from "../utils/vectorSync.js";

export const getHospitalInfo = asyncHandler(async (req, res) => {
  let info = await HospitalInfo.findOne();
  if (!info) {
    info = await HospitalInfo.create({ name: "City Care Hospital" });
  }
  res.json({ hospital: info });
});

export const updateHospitalInfo = asyncHandler(async (req, res) => {
  let info = await HospitalInfo.findOne();
  if (!info) info = await HospitalInfo.create(req.body);
  else info = await HospitalInfo.findByIdAndUpdate(info._id, req.body, { new: true });
  await syncToVector("hospital", info);
  res.json({ hospital: info });
});

export const deleteHospitalImage = asyncHandler(async (req, res) => {
  const info = await HospitalInfo.findOne();
  if (!info) return res.status(404).json({ message: "Hospital info not found" });
  info.images = info.images.filter((img) => img !== req.params.imageUrl);
  await info.save();
  res.json({ hospital: info });
});

export const addHospitalImage = asyncHandler(async (req, res) => {
  const { imageUrl } = req.body;
  const info = await HospitalInfo.findOne();
  if (!info) return res.status(404).json({ message: "Hospital info not found" });
  if (imageUrl) info.images.push(imageUrl);
  await info.save();
  res.json({ hospital: info });
});
