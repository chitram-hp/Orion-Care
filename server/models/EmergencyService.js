import mongoose from "mongoose";

const emergencyServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    phone: String,
    location: String,
    is24x7: { type: Boolean, default: true },
    procedure: String,
    department: String,
  },
  { timestamps: true }
);

export default mongoose.model("EmergencyService", emergencyServiceSchema);
