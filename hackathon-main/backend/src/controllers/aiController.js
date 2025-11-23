// backend/src/controllers/aiController.js
const Usage = require('../models/Usage');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');

/**
 * GET /api/ai/recommend
 * Protected (user)
 * Returns a simple rule-based plan recommendation based on average usage.
 * Response: { recommendedPlan, reason, avgUsage }
 */
exports.recommendForUser = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get user's active subscriptions (if user has many subs)
    const subs = await Subscription.find({ user: userId });
    if (!subs || subs.length === 0) {
      // No subscription history -> recommend the lowest priced/lowest quota plan
      const fallback = await Plan.findOne({}).sort({ price: 1 }).limit(1);
      return res.json({ recommendedPlan: fallback, avgUsage: 0, reason: 'no subscription history' });
    }

    const subIds = subs.map(s => s._id);

    // Compute average usage (average of dataUsedGB across usage entries)
    const agg = await Usage.aggregate([
      { $match: { subscription: { $in: subIds } } },
      { $group: { _id: null, avgUsage: { $avg: '$dataUsedGB' } } }
    ]);

    const avgUsage = (agg[0] && agg[0].avgUsage) ? agg[0].avgUsage : 0;

    // Find the smallest plan whose quotaGB >= avgUsage (round up)
    const needed = Math.ceil(avgUsage);
    let recommended = null;
    if (needed === 0) {
      // If avg usage is zero, recommend the cheapest plan
      recommended = await Plan.findOne({}).sort({ price: 1 }).limit(1);
      return res.json({
        recommendedPlan: recommended,
        avgUsage,
        reason: 'zero or very low usage — cheapest plan recommended'
      });
    }

    recommended = await Plan.findOne({ quotaGB: { $gte: needed } }).sort({ quotaGB: 1 }).limit(1);

    if (!recommended) {
      // No plan exactly matches — recommend the largest available
      const fallback = await Plan.findOne({}).sort({ quotaGB: -1 }).limit(1);
      return res.json({
        recommendedPlan: fallback,
        avgUsage,
        reason: 'no plan has exact capacity — returning highest quota plan'
      });
    }

    res.json({ recommendedPlan: recommended, avgUsage, reason: `recommended to cover avg usage ${avgUsage.toFixed(2)} GB` });
  } catch (err) {
    next(err);
  }
};
