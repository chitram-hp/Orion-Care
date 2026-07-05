import mongoose from "mongoose";

const labOrderSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    tests: [{ type: mongoose.Schema.Types.ObjectId, ref: "LabTest" }],
    testNames: [String],
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "cancelled"],
      default: "pending",
    },
    totalPrice: Number,
    orderedAt: { type: Date, default: Date.now },
    completedAt: Date,
    reportUrl: String,
    reportTitle: String,
    notes: String,
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("LabOrder", labOrderSchema);
