import express from "express";
import { createPlan, getPlans, updatePlan, deletePlan } from "../controllers/planController.js";

const router = express.Router();

router.post("/", createPlan);
router.get("/", getPlans);
router.put("/:id", updatePlan);
router.delete("/:id", deletePlan);

export default router;
