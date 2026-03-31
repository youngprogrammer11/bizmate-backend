const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Worker, Rating } = require('../models');

// GET /api/workers?skill=plumber&location=Lagos&q=john
router.get('/', auth, async (req, res) => {
  try {
    const { skill, location, q, limit = 20, page = 1 } = req.query;
    const filter = {};
    if (skill)    filter.skill     = { $regex: skill, $options: 'i' };
    if (location) filter.location  = { $regex: location, $options: 'i' };
    if (q)        filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { skill: { $regex: q, $options: 'i' } },
      { bio: { $regex: q, $options: 'i' } },
    ];
    const workers = await Worker.find(filter)
      .sort({ rating: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));
    const total = await Worker.countDocuments(filter);
    res.json({ success: true, data: workers, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/workers/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    const reviews = await Rating.find({ worker_id: req.params.id }).sort({ created_at: -1 }).limit(10);
    res.json({ success: true, data: { ...worker.toObject(), reviews } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/workers — create worker profile
router.post('/', auth, async (req, res) => {
  try {
    const { name, skill, location, phone_number, bio } = req.body;
    if (!name || !skill || !location || !phone_number)
      return res.status(400).json({ success: false, message: 'name, skill, location, phone_number required' });
    const worker = await Worker.create({ name, skill, location, phone_number, bio, user_id: req.user._id });
    res.status(201).json({ success: true, data: worker });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/workers/:id/rate
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { rating, review } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be 1-5' });

    // Upsert rating
    await Rating.findOneAndUpdate(
      { worker_id: req.params.id, user_id: req.user._id },
      { rating, review },
      { upsert: true, new: true }
    );

    // Recompute average
    const stats = await Rating.aggregate([
      { $match: { worker_id: require('mongoose').Types.ObjectId(req.params.id) } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    await Worker.findByIdAndUpdate(req.params.id, {
      rating: parseFloat(stats[0].avg.toFixed(1)),
      rating_count: stats[0].count
    });

    res.json({ success: true, message: 'Rating submitted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/workers/skills/list — distinct skills for filter UI
router.get('/meta/skills', auth, async (req, res) => {
  try {
    const skills = await Worker.distinct('skill');
    res.json({ success: true, data: skills.sort() });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
