import express from "express";
import { createSubscription, getMySubscriptions, updateSubscription } 
from "../controllers/subscriptionController.js";

const router = express.Router();

router.post("/", createSubscription);
router.get("/", getMySubscriptions);
router.put("/:id", updateSubscription);

export default router;
