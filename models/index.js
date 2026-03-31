const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── User Model ───────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  phone_number:  { type: String, required: true, unique: true, trim: true },
  business_name: { type: String, required: true, trim: true },
  password_hash: { type: String, required: true },
  otp:           { type: String },
  otp_expires:   { type: Date },
  is_verified:   { type: Boolean, default: false },
  fcm_token:     { type: String }, // Firebase push token
}, { timestamps: { createdAt: 'created_at' } });

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password_hash);
};
userSchema.pre('save', async function(next) {
  if (!this.isModified('password_hash')) return next();
  this.password_hash = await bcrypt.hash(this.password_hash, 12);
  next();
});
const User = mongoose.model('User', userSchema);

// ─── Sales Model ──────────────────────────────────────────────────────────────
const saleSchema = new mongoose.Schema({
  user_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item_name: { type: String, required: true, trim: true },
  amount:    { type: Number, required: true, min: 0 },
  note:      { type: String, trim: true },
  date:      { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at' } });
const Sale = mongoose.model('Sale', saleSchema);

// ─── Expenses Model ───────────────────────────────────────────────────────────
const expenseSchema = new mongoose.Schema({
  user_id:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expense_name: { type: String, required: true, trim: true },
  amount:       { type: Number, required: true, min: 0 },
  category:     { type: String, enum: ['Rent', 'Salary', 'Transport', 'Stock', 'Utilities', 'Marketing', 'Other'], default: 'Other' },
  note:         { type: String, trim: true },
  date:         { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at' } });
const Expense = mongoose.model('Expense', expenseSchema);

// ─── Debts Model ──────────────────────────────────────────────────────────────
const debtSchema = new mongoose.Schema({
  user_id:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customer_name: { type: String, required: true, trim: true },
  phone_number:  { type: String, trim: true },
  amount:        { type: Number, required: true, min: 0 },
  due_date:      { type: Date, required: true },
  status:        { type: String, enum: ['unpaid', 'paid', 'overdue'], default: 'unpaid' },
}, { timestamps: { createdAt: 'created_at' } });
const Debt = mongoose.model('Debt', debtSchema);

// ─── Workers Model ────────────────────────────────────────────────────────────
const workerSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  skill:        { type: String, required: true, trim: true },
  location:     { type: String, required: true, trim: true },
  phone_number: { type: String, required: true, trim: true },
  bio:          { type: String, trim: true },
  rating:       { type: Number, default: 0, min: 0, max: 5 },
  rating_count: { type: Number, default: 0 },
  is_available: { type: Boolean, default: true },
  user_id:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // worker's account if any
}, { timestamps: { createdAt: 'created_at' } });
workerSchema.index({ skill: 'text', location: 'text', name: 'text' });
const Worker = mongoose.model('Worker', workerSchema);

// ─── Ratings Model ────────────────────────────────────────────────────────────
const ratingSchema = new mongoose.Schema({
  worker_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  user_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  review:    { type: String, trim: true },
}, { timestamps: { createdAt: 'created_at' } });
ratingSchema.index({ worker_id: 1, user_id: 1 }, { unique: true }); // one rating per user per worker
const Rating = mongoose.model('Rating', ratingSchema);

module.exports = { User, Sale, Expense, Debt, Worker, Rating };
