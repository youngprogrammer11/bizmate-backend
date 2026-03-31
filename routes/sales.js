// ─────────────────────────────────────────────────────────────────────────────
// routes/sales.js
// ─────────────────────────────────────────────────────────────────────────────
const express = require('express');
const salesRouter = express.Router();
const auth = require('../middleware/auth');
const { Sale } = require('../models');

salesRouter.get('/', auth, async (req, res) => {
  try {
    const { from, to, limit = 50, page = 1 } = req.query;
    const filter = { user_id: req.user._id };
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to)   filter.date.$lte = new Date(to);
    }
    const sales = await Sale.find(filter)
      .sort({ date: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));
    const total = await Sale.countDocuments(filter);
    res.json({ success: true, data: sales, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

salesRouter.post('/', auth, async (req, res) => {
  try {
    const { item_name, amount, date, note } = req.body;
    if (!item_name || !amount) return res.status(400).json({ success: false, message: 'item_name and amount required' });
    const sale = await Sale.create({ user_id: req.user._id, item_name, amount, date, note });
    res.status(201).json({ success: true, data: sale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

salesRouter.put('/:id', auth, async (req, res) => {
  try {
    const sale = await Sale.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      req.body, { new: true }
    );
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, data: sale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

salesRouter.delete('/:id', auth, async (req, res) => {
  try {
    const sale = await Sale.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, message: 'Sale deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = salesRouter;
