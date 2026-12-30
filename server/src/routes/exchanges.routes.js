import express from 'express';
import Exchange from '../models/Exchange.js';
import Listing from '../models/Listing.js';
import Request from '../models/Request.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { protect } from '../middleware/auth.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();
router.use(protect);

// GET /api/exchanges
router.get('/', async (req, res, next) => {
  try {
    const exchanges = await Exchange.find({
      $or: [{ provider: req.user._id }, { receiver: req.user._id }],
    })
      .populate('listing', 'title images category exchangeType price campus pickupLocation')
      .populate('provider', 'fullName avatar verificationStatus department ratingAvg')
      .populate('receiver', 'fullName avatar verificationStatus department ratingAvg')
      .sort({ createdAt: -1 });

    const myReviews = await Review.find({
      reviewer: req.user._id,
      exchange: { $in: exchanges.map((e) => e._id) },
    }).select('exchange');
    const reviewedSet = new Set(myReviews.map((r) => r.exchange.toString()));

    res.json({
      exchanges: exchanges.map((ex) => ({
        ...ex.toObject(),
        hasReviewed: reviewedSet.has(ex._id.toString()),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/exchanges/:id/confirm
router.patch('/:id/confirm', async (req, res, next) => {
  try {
    const exchange = await Exchange.findById(req.params.id).populate('listing');
    if (!exchange) return res.status(404).json({ message: 'Exchange not found.' });

    const userId = req.user._id.toString();
    const isProvider = exchange.provider.toString() === userId;
    const isReceiver = exchange.receiver.toString() === userId;
    if (!isProvider && !isReceiver) {
      return res.status(403).json({ message: 'Not authorized for this exchange.' });
    }

    if (isProvider) exchange.providerConfirmed = true;
    if (isReceiver) exchange.receiverConfirmed = true;

    if (exchange.providerConfirmed && exchange.receiverConfirmed) {
      exchange.status = 'completed';
      exchange.completedAt = new Date();

      await Listing.findByIdAndUpdate(exchange.listing._id, { status: 'exchanged' });
      if (exchange.request) {
        await Request.findByIdAndUpdate(exchange.request, { status: 'completed' });
      }
      await Promise.all([
        User.findByIdAndUpdate(exchange.provider, { $inc: { completedExchanges: 1 } }),
        User.findByIdAndUpdate(exchange.receiver, { $inc: { completedExchanges: 1 } }),
        createNotification({
          user: exchange.provider,
          type: 'exchange',
          title: 'Exchange completed!',
          message: `Your exchange for "${exchange.listing.title}" is confirmed. You can now leave a review.`,
          link: '/dashboard/exchanges',
        }),
        createNotification({
          user: exchange.receiver,
          type: 'exchange',
          title: 'Exchange completed!',
          message: `Your exchange for "${exchange.listing.title}" is confirmed. You can now leave a review.`,
          link: '/dashboard/exchanges',
        }),
      ]);
    } else {
      const otherUser = isProvider ? exchange.receiver : exchange.provider;
      await createNotification({
        user: otherUser,
        type: 'exchange',
        title: 'Confirm your exchange',
        message: `${req.user.fullName} confirmed the handover of "${exchange.listing.title}". Please confirm to complete.`,
        link: '/dashboard/exchanges',
      });
    }

    await exchange.save();
    res.json({ exchange });
  } catch (err) {
    next(err);
  }
});

export default router;
