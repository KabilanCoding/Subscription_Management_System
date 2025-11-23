import mongoose from "mongoose";

const planSchema = new mongoose.Schema({
  planName: { type: String, required: true },
  quota: { type: Number, required: true }, // GB
  price: { type: Number, required: true },
  validity: { type: Number, required: true }, // days
  tier: { type: String, enum: ["basic", "standard", "premium"], default: "basic" }
}, { timestamps: true });

export default mongoose.model("Plan", planSchema);
