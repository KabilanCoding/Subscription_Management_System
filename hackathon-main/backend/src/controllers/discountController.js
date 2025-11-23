// backend/src/controllers/discountController.js
const Discount = require('../models/Discount');

/**
 * POST /api/discounts
 * Admin-only
 * Body: { code, percentage, active?, validFrom?, validTo?, conditions? }
 */
exports.createDiscount = async (req, res, next) => {
  try {
    const { code, percentage } = req.body;
    if (!code || typeof percentage === 'undefined') {
      return res.status(400).json({ message: 'code and percentage required' });
    }
    if (percentage < 0 || percentage > 100) {
      return res.status(400).json({ message: 'percentage must be between 0 and 100' });
    }

    const exists = await Discount.findOne({ code });
    if (exists) return res.status(400).json({ message: 'Discount code already exists' });

    const d = await Discount.create(req.body);
    res.status(201).json(d);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/discounts
 * Public list (you can restrict to admin if desired)
 */
exports.listDiscounts = async (req, res, next) => {
  try {
    const filters = {};
    if (typeof req.query.active !== 'undefined') {
      filters.active = req.query.active === 'true';
    }
    const list = await Discount.find(filters).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/discounts/:code
 * Optional: get discount by code
 */
exports.getDiscountByCode = async (req, res, next) => {
  try {
    const d = await Discount.findOne({ code: req.params.code });
    if (!d) return res.status(404).json({ message: 'Discount not found' });
    res.json(d);
  } catch (err) {
    next(err);
  }
};
