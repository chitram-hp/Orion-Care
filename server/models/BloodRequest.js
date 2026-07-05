import mongoose from "mongoose";

const bloodRequestSchema = new mongoose.Schema(
  {
    bloodGroup: { type: String, required: true },
    units: { type: Number, required: true },
    patientName: String,
    urgency: { type: String, enum: ["normal", "urgent", "critical"], default: "normal" },
    status: { type: String, enum: ["pending", "fulfilled", "cancelled"], default: "pending" },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("BloodRequest", bloodRequestSchema);
