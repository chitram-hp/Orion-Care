import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: true }
);

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    patientId: { type: String, unique: true },
    name: { type: String, required: true },
    email: String,
    phone: String,
    dateOfBirth: Date,
    gender: { type: String, enum: ["male", "female", "other"] },
    bloodGroup: String,
    address: String,
    allergies: [String],
    medicalHistory: [String],
    emergencyContact: {
      name: String,
      phone: String,
      relation: String,
    },
    insurance: {
      provider: String,
      policyNumber: String,
      validUntil: Date,
    },
    reports: [reportSchema],
    pastVisits: [
      {
        date: Date,
        department: String,
        doctor: String,
        diagnosis: String,
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

patientSchema.index({ name: "text", patientId: "text", email: "text" });

export default mongoose.model("Patient", patientSchema);
