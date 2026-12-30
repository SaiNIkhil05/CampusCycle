import express from 'express';
import { z } from 'zod';
import Review from '../models/Review.js';
import Exchange from '../models/Exchange.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();

// GET /api/reviews/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const [received, given] = await Promise.all([
      Review.find({ reviewee: req.user._id })
        .populate('reviewer', 'fullName avatar department verificationStatus')
        .populate('listing', 'title images')
        .sort({ createdAt: -1 }),
      Review.find({ reviewer: req.user._id })
        .populate('reviewee', 'fullName avatar department verificationStatus')
        .populate('listing', 'title images')
        .sort({ createdAt: -1 }),
    ]);
    res.json({ received, given });
  } catch (err) {
    next(err);
  }
});

// GET /api/reviews/user/:userId
router.get('/user/:userId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'fullName avatar department verificationStatus')
      .populate('listing', 'title')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews — Strictly requires a completed exchange!
router.post('/', protect, async (req, res, next) => {
  try {
    const schema = z.object({
      exchangeId: z.string().min(1),
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().min(5, 'Please write a short review comment').max(800),
    });
    const { exchangeId, rating, comment } = schema.parse(req.body);

    const exchange = await Exchange.findById(exchangeId).populate('listing', 'title');
    if (!exchange) return res.status(404).json({ message: 'Exchange not found.' });
    if (exchange.status !== 'completed') {
      return res.status(400).json({ message: 'Reviews can only be submitted after a completed exchange.' });
    }

    const userId = req.user._id.toString();
    const isProvider = exchange.provider.toString() === userId;
    const isReceiver = exchange.receiver.toString() === userId;
    if (!isProvider && !isReceiver) {
      return res.status(403).json({ message: 'Only participants in this exchange can leave a review.' });
    }

    const revieweeId = isProvider ? exchange.receiver : exchange.provider;

    const existing = await Review.findOne({ exchange: exchange._id, reviewer: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this exchange.' });
    }

    const review = await Review.create({
      exchange: exchange._id,
      listing: exchange.listing._id,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      comment,
    });

    // Recompute reviewee rating aggregate
    const stats = await Review.aggregate([
      { $match: { reviewee: review.reviewee } },
      { $group: { _id: '$reviewee', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats.length) {
      await User.findByIdAndUpdate(revieweeId, {
        ratingAvg: Math.round(stats[0].avg * 10) / 10,
        ratingCount: stats[0].count,
      });
    }

    await createNotification({
      user: revieweeId,
      type: 'review',
      title: `New ${rating}-star review`,
      message: `${req.user.fullName} reviewed your exchange of "${exchange.listing.title}".`,
      link: '/dashboard/reviews',
    });

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

export default router;
