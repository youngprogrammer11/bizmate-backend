// ─────────────────────────────────────────────────────────────────────────────
// routes/expenses.js
// ─────────────────────────────────────────────────────────────────────────────
const express = require('express');
const expRouter = express.Router();
const auth = require('../middleware/auth');
const { Expense } = require('../models');

expRouter.get('/', auth, async (req, res) => {
  try {
    const { from, to, category, limit = 50, page = 1 } = req.query;
    const filter = { user_id: req.user._id };
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to)   filter.date.$lte = new Date(to);
    }
    const expenses = await Expense.find(filter).sort({ date: -1 }).limit(Number(limit)).skip((Number(page)-1)*Number(limit));
    const total = await Expense.countDocuments(filter);
    res.json({ success: true, data: expenses, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

expRouter.post('/', auth, async (req, res) => {
  try {
    const { expense_name, amount, category, note, date } = req.body;
    if (!expense_name || !amount) return res.status(400).json({ success: false, message: 'expense_name and amount required' });
    const expense = await Expense.create({ user_id: req.user._id, expense_name, amount, category, note, date });
    res.status(201).json({ success: true, data: expense });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

expRouter.put('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate({ _id: req.params.id, user_id: req.user._id }, req.body, { new: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: expense });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

expRouter.delete('/:id', auth, async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = expRouter;
