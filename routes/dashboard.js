const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Sale, Expense, Debt } = require('../models');

// GET /api/dashboard — today's summary + smart insights
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay   = new Date(today.setHours(23, 59, 59, 999));

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    // ── Today ──────────────────────────────────────────────────────
    const [todaySales, todayExpenses, totalDebt] = await Promise.all([
      Sale.aggregate([
        { $match: { user_id: userId, date: { $gte: startOfDay, $lte: endOfDay } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Expense.aggregate([
        { $match: { user_id: userId, date: { $gte: startOfDay, $lte: endOfDay } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Debt.aggregate([
        { $match: { user_id: userId, status: { $in: ['unpaid', 'overdue'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const dailySales    = todaySales[0]?.total || 0;
    const dailyExpenses = todayExpenses[0]?.total || 0;
    const dailyProfit   = dailySales - dailyExpenses;

    // ── Weekly comparison for insights ────────────────────────────
    const [prevWeekSales, prevWeekExpenses] = await Promise.all([
      Sale.aggregate([
        { $match: { user_id: userId, date: { $gte: startOfWeek } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { user_id: userId, date: { $gte: startOfWeek } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const weeklySales    = prevWeekSales[0]?.total || 0;
    const weeklyExpenses = prevWeekExpenses[0]?.total || 0;
    const weeklyProfit   = weeklySales - weeklyExpenses;

    // ── Smart insight message ──────────────────────────────────────
    const formatNaira = (n) => `₦${n.toLocaleString('en-NG')}`;
    let insight = null;
    if (weeklyProfit > 0)  insight = `You made ${formatNaira(weeklyProfit)} profit this week! 🎉`;
    if (weeklyProfit < 0)  insight = `You spent ${formatNaira(Math.abs(weeklyProfit))} more than you earned this week.`;
    if (dailySales === 0)  insight = `No sales recorded yet today. Start logging! 💪`;

    res.json({
      success: true,
      data: {
        today: {
          sales:    dailySales,
          expenses: dailyExpenses,
          profit:   dailyProfit,
        },
        total_debt: totalDebt[0]?.total || 0,
        weekly: {
          sales:    weeklySales,
          expenses: weeklyExpenses,
          profit:   weeklyProfit,
        },
        insight,
        user: {
          name:          req.user.name,
          business_name: req.user.business_name,
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
