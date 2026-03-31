const { Debt } = require('../models');

const updateOverdueDebts = async () => {
  const result = await Debt.updateMany(
    { status: 'unpaid', due_date: { $lt: new Date() } },
    { $set: { status: 'overdue' } }
  );
  console.log(`✅ Cron: Marked ${result.modifiedCount} debts as overdue`);
};

module.exports = { updateOverdueDebts };
