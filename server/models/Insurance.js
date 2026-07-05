import mongoose from "mongoose";

const insuranceSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },
    plans: [String],
    claimProcess: String,
    requiredDocuments: [String],
    contactPhone: String,
    contactEmail: String,
    isActive: { type: Boolean, default: true },
    coverageDetails: String,
  },
  { timestamps: true }
);

export default mongoose.model("Insurance", insuranceSchema);
