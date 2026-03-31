const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone_number, business_name, password } = req.body;
    if (!name || !phone_number || !business_name || !password)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    const existing = await User.findOne({ phone_number });
    if (existing) return res.status(409).json({ success: false, message: 'Phone number already registered' });

    const otp = generateOTP();
    const user = await User.create({
      name, phone_number, business_name,
      password_hash: password,
      otp,
      otp_expires: new Date(Date.now() + 10 * 60 * 1000), // 10 min
    });

    // TODO: Send OTP via Twilio/Termii
    console.log(`OTP for ${phone_number}: ${otp}`);

    res.status(201).json({ success: true, message: 'OTP sent to your phone number', user_id: user._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { user_id, otp } = req.body;
    const user = await User.findById(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.otp !== otp || user.otp_expires < Date.now())
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    user.is_verified = true;
    user.otp = undefined;
    user.otp_expires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({ success: true, token, user: { id: user._id, name: user.name, business_name: user.business_name } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { phone_number, password } = req.body;
    const user = await User.findOne({ phone_number });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid phone number or password' });
    if (!user.is_verified)
      return res.status(403).json({ success: false, message: 'Please verify your phone number first' });

    const token = signToken(user._id);
    res.json({ success: true, token, user: { id: user._id, name: user.name, business_name: user.business_name } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { phone_number } = req.body;
    const user = await User.findOne({ phone_number });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = generateOTP();
    user.otp = otp;
    user.otp_expires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`Resent OTP for ${phone_number}: ${otp}`);
    res.json({ success: true, message: 'OTP resent successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/update-fcm-token
router.post('/update-fcm-token', require('../middleware/auth'), async (req, res) => {
  try {
    const { fcm_token } = req.body;
    await User.findByIdAndUpdate(req.user._id, { fcm_token });
    res.json({ success: true, message: 'FCM token updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
