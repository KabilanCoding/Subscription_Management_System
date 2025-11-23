import mongoose from "mongoose";

const discountSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  percentage: { type: Number, required: true },
  conditions: { type: String },
  validity: { type: Date }
}, { timestamps: true });

export default mongoose.model("Discount", discountSchema);
