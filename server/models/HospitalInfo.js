import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
  { name: String, address: String, phone: String },
  { _id: false }
);

const hospitalInfoSchema = new mongoose.Schema(
  {
    name: { type: String, default: "City Care Hospital" },
    tagline: String,
    history: String,
    vision: String,
    mission: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    phone: String,
    emergencyPhone: String,
    ambulancePhone: String,
    email: String,
    website: String,
    opdTimings: String,
    visitingHours: String,
    emergencyTimings: String,
    facilities: [String],
    infrastructure: [String],
    branches: [branchSchema],
    awards: [String],
    emergencyServices: [String],
    accessibility: [String],
    parking: String,
    cafeteria: String,
    wifi: String,
    atm: String,
    bloodBank: String,
    icu: String,
    nicu: String,
    traumaCenter: String,
    images: [String],
    statistics: {
      beds: Number,
      doctors: Number,
      departments: Number,
      patientsServed: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("HospitalInfo", hospitalInfoSchema);
