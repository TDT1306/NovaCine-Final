const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

// Subscribe to notifications
router.post('/subscribe', protect, async (req, res, next) => {
  try {
    const { subscription } = req.body;
    if (!subscription) {
      return res.status(400).json({ success: false, message: 'Subscription object required' });
    }

    let userSub = await Subscription.findOne({ userId: req.user.id });
    if (userSub) {
      userSub.subscription = subscription;
      userSub.updatedAt = Date.now();
      await userSub.save();
    } else {
      userSub = await Subscription.create({
        userId: req.user.id,
        subscription,
      });
    }

    res.json({ success: true, message: 'Subscribed successfully' });
  } catch (error) {
    next(error);
  }
});

// Unsubscribe from notifications
router.post('/unsubscribe', protect, async (req, res, next) => {
  try {
    await Subscription.findOneAndDelete({ userId: req.user.id });
    res.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (error) {
    next(error);
  }
});

// Fetch subscriptions (admin only) - for sending notifications
router.get('/subscriptions', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const subscriptions = await Subscription.find().select('subscription');
    res.json({ success: true, subscriptions: subscriptions.map(s => s.subscription) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;