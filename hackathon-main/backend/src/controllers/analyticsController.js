// backend/src/controllers/analyticsController.js
const Subscription = require('../models/Subscription');
const Usage = require('../models/Usage');
const Plan = require('../models/Plan');

/**
 * GET /api/analytics/top-plans?limit=5
 * Admin-only: returns top plans by active subscription count
 */
exports.topPlans = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit || '5', 10);
    const pipeline = [
      { $match: { status: 'active' } },
      { $group: { _id: '$plan', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'plans',
          localField: '_id',
          foreignField: '_id',
          as: 'plan'
        }
      },
      { $unwind: '$plan' },
      { $project: { _id: 0, planId: '$plan._id', name: '$plan.name', count: 1 } }
    ];
    const result = await Subscription.aggregate(pipeline);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/analytics/monthly-trends?year=2025
 * Admin-only: returns counts grouped by month and status for the given year
 */
exports.monthlyTrends = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year || (new Date()).getFullYear(), 10);
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);

    const pipeline = [
      { $match: { createdAt: { $gte: start, $lt: end } } },
      {
        $project: {
          month: { $month: '$createdAt' },
          status: 1
        }
      },
      {
        $group: {
          _id: { month: '$month', status: '$status' },
          count: { $sum: 1 }
        }
      }
    ];

    const raw = await Subscription.aggregate(pipeline);
    // Transform to object: { month: { status: count, ... }, ... }
    const out = {};
    for (let i = 1; i <= 12; i++) out[i] = {};

    raw.forEach(r => {
      const month = r._id.month;
      const status = r._id.status;
      out[month][status] = r.count;
    });

    res.json({ year, months: out });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/analytics/predict-churn
 * Admin-only: naive churn predictor based on usage decline.
 * For each subscription, compares usage in last 3 months vs previous 3 months.
 */
exports.predictChurn = async (req, res, next) => {
  try {
    const now = new Date();
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(now.getMonth() - 3);
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(now.getMonth() - 6);

    const subs = await Subscription.find({}); // you might restrict to active only

    const flagged = [];

    // For simplicity: iterate subscriptions and compute sums (ok for small datasets)
    for (const s of subs) {
      const recentAgg = await Usage.aggregate([
        { $match: { subscription: s._id, date: { $gte: threeMonthsAgo, $lte: now } } },
        { $group: { _id: null, totalRecent: { $sum: '$dataUsedGB' } } }
      ]);
      const olderAgg = await Usage.aggregate([
        { $match: { subscription: s._id, date: { $gte: sixMonthsAgo, $lt: threeMonthsAgo } } },
        { $group: { _id: null, totalOlder: { $sum: '$dataUsedGB' } } }
      ]);

      const totalRecent = (recentAgg[0] && recentAgg[0].totalRecent) ? recentAgg[0].totalRecent : 0;
      const totalOlder = (olderAgg[0] && olderAgg[0].totalOlder) ? olderAgg[0].totalOlder : 0;

      // If older usage > 0 and recent is less than 50% of older, flag it
      if (totalOlder > 0 && totalRecent / totalOlder < 0.5) {
        flagged.push({
          subscriptionId: s._id,
          user: s.user,
          plan: s.plan,
          totalRecent,
          totalOlder,
          ratio: totalOlder === 0 ? 0 : +(totalRecent / totalOlder).toFixed(3)
        });
      }
    }

    // Sort by lowest ratio (most likely churn) and return top N
    flagged.sort((a, b) => a.ratio - b.ratio);
    const limit = parseInt(req.query.limit || '10', 10);
    res.json({ suspicious: flagged.slice(0, limit) });
  } catch (err) {
    next(err);
  }
};
