import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    genericName: String,
    category: String,
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    unit: { type: String, default: "tablet" },
    prescriptionRequired: { type: Boolean, default: false },
    manufacturer: String,
    expiryDate: Date,
    isAvailable: { type: Boolean, default: true },
    description: String,
  },
  { timestamps: true }
);

medicineSchema.index({ name: "text", genericName: "text", category: "text" });

export default mongoose.model("Medicine", medicineSchema);
