import Subscription from "../models/Subscription.js";
import Plan from "../models/Plan.js";

// 📌 Create subscription
export const createSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate, endDate } = req.body;

    const plan = await Plan.findById(planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    const subscription = new Subscription({
      user: userId,
      plan: planId,
      startDate,
      endDate
    });

    await subscription.save();
    res.status(201).json(subscription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Get user subscriptions
export const getMySubscriptions = async (req, res) => {
  try {
    const { userId } = req.query;

    const subscriptions = await Subscription.find({ user: userId })
      .populate("plan")
      .exec();

    res.status(200).json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Update subscription
export const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const subscription = await Subscription.findByIdAndUpdate(id, updates, { new: true });
    if (!subscription) return res.status(404).json({ message: "Subscription not found" });

    res.status(200).json(subscription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
