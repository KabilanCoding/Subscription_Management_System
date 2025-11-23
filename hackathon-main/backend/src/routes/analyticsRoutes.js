import express from "express";
import { getTopPlans, getTrends } from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/top-plans", getTopPlans);
router.get("/trends", getTrends);

export default router;
