import mongoose from "mongoose";

const usageSchema = new mongoose.Schema({
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription", required: true },
  dataUsed: { type: Number, default: 0 }, // GB
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Usage", usageSchema);
