import mongoose from "mongoose";

const bloodStockSchema = new mongoose.Schema(
  {
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: true,
      unique: true,
    },
    units: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    donationTimings: String,
    contactExtension: String,
  },
  { timestamps: true }
);

export default mongoose.model("BloodStock", bloodStockSchema);
