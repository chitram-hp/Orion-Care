import mongoose from "mongoose";

const labTestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, unique: true },
    category: String,
    price: { type: Number, required: true },
    duration: String,
    description: String,
    preparation: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("LabTest", labTestSchema);
