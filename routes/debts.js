const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Debt } = require('../models');

// Called by cron job daily to mark overdue debts
const updateOverdueDebts = async () => {
  const result = await Debt.updateMany(
    { status: 'unpaid', due_date: { $lt: new Date() } },
    { $set: { status: 'overdue' } }
  );
  console.log(`✅ Marked ${result.modifiedCount} debts as overdue`);
};

// GET /api/debts
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { user_id: req.user._id };
    if (status) filter.status = status;
    const debts = await Debt.find(filter).sort({ due_date: 1 });
    res.json({ success: true, data: debts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/debts
router.post('/', auth, async (req, res) => {
  try {
    const { customer_name, phone_number, amount, due_date } = req.body;
    if (!customer_name || !amount || !due_date)
      return res.status(400).json({ success: false, message: 'customer_name, amount and due_date required' });
    const debt = await Debt.create({ user_id: req.user._id, customer_name, phone_number, amount, due_date });
    res.status(201).json({ success: true, data: debt });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PUT /api/debts/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const debt = await Debt.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      req.body, { new: true }
    );
    if (!debt) return res.status(404).json({ success: false, message: 'Debt not found' });
    res.json({ success: true, data: debt });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PATCH /api/debts/:id/mark-paid
router.patch('/:id/mark-paid', auth, async (req, res) => {
  try {
    const debt = await Debt.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      { status: 'paid' }, { new: true }
    );
    if (!debt) return res.status(404).json({ success: false, message: 'Debt not found' });
    res.json({ success: true, data: debt, message: `${debt.customer_name}'s debt marked as paid ✅` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE /api/debts/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Debt.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    res.json({ success: true, message: 'Debt record deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
module.exports.updateOverdueDebts = updateOverdueDebts;
