import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, trim: true, lowercase: true },
    subject:   { type: String, required: true, trim: true },
    message:   { type: String, required: true, trim: true },
    status:    { type: String, enum: ["received", "email_sent", "email_failed"], default: "received" },
    ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

contactMessageSchema.index({ email: 1, createdAt: -1 });

export default mongoose.model("ContactMessage", contactMessageSchema);
