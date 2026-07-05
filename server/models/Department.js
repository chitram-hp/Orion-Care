import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    headDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    services: [String],
    location: String,
    floor: String,
    workingHours: String,
    contactExtension: String,
    contactPhone: String,
    images: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Department", departmentSchema);
