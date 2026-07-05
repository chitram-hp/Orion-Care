import mongoose from "mongoose";

const scheduleSlotSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    startTime: String,
    endTime: String,
    maxPatients: { type: Number, default: 10 },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    specialty: { type: String, required: true },
    specialization: String,
    department: { type: String, required: true },
    departmentRef: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    qualification: String,
    experienceYears: Number,
    languages: [String],
    gender: { type: String, enum: ["male", "female", "other"] },
    consultationFee: Number,
    roomNumber: String,
    contact: String,
    email: String,
    availability: String,
    schedule: [scheduleSlotSchema],
    isDepartmentHead: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    photoUrl: String,
    bio: String,
  },
  { timestamps: true }
);

doctorSchema.index({ name: "text", specialty: "text", department: "text" });
doctorSchema.index({ isActive: 1, specialty: 1, experienceYears: -1 });
doctorSchema.index({ isActive: 1, department: 1, consultationFee: 1 });
doctorSchema.index({ isActive: 1, gender: 1 });
doctorSchema.index({ languages: 1 });

export default mongoose.model("Doctor", doctorSchema);
