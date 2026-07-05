import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    department: String,
    date: { type: Date, required: true },
    slotTime: String,
    reason: String,
    notes: String,
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled", "completed", "rescheduled"],
      default: "pending",
    },
    consultationType: { type: String, enum: ["in-person", "teleconsultation"], default: "in-person" },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

appointmentSchema.index({ date: 1, doctor: 1 });

export default mongoose.model("Appointment", appointmentSchema);
