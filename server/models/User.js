import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { ROLES } from "../config/roles.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES).filter((r) => r !== ROLES.GUEST),
      default: ROLES.PATIENT,
    },
    phone: String,
    department: String,
    profilePhoto: String,
    emailVerified: { type: Boolean, default: false },
    theme: { type: String, enum: ["light", "dark"], default: "light" },
    isActive: { type: Boolean, default: true },
    doctorProfile: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    patientProfile: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
