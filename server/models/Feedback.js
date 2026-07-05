import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: String,
    email: String,
    type: {
      type: String,
      enum: ["rating", "review", "complaint", "suggestion"],
      default: "review",
    },
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    department: String,
    status: { type: String, enum: ["new", "reviewed", "resolved"], default: "new" },
  },
  { timestamps: true }
);

export default mongoose.model("Feedback", feedbackSchema);
