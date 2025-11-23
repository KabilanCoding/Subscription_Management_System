import express from "express";
import { createDiscount, getDiscounts, applyDiscount } from "../controllers/discountController.js";

const router = express.Router();

router.post("/", createDiscount);
router.get("/", getDiscounts);
router.post("/apply", applyDiscount);

export default router;
