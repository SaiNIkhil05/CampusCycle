import express from 'express';
import Wishlist from '../models/Wishlist.js';
import Listing from '../models/Listing.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/wishlist
router.get('/', async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id })
      .populate({
        path: 'listing',
        populate: {
          path: 'seller',
          select: 'fullName avatar verificationStatus college ratingAvg',
        },
      })
      .sort({ createdAt: -1 });

    const activeItems = items.filter((item) => item.listing && item.listing.status !== 'removed');
    res.json({ items: activeItems });
  } catch (err) {
    next(err);
  }
});

// GET /api/wishlist/ids
router.get('/ids', async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id }).select('listing');
    res.json({ ids: items.map((i) => i.listing.toString()) });
  } catch (err) {
    next(err);
  }
});

// POST /api/wishlist/toggle/:listingId
router.post('/toggle/:listingId', async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const listing = await Listing.findById(listingId);
    if (!listing || listing.status === 'removed') {
      return res.status(404).json({ message: 'Listing not found.' });
    }

    const existing = await Wishlist.findOne({ user: req.user._id, listing: listingId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ saved: false, message: 'Removed from wishlist.' });
    }

    await Wishlist.create({ user: req.user._id, listing: listingId });
    res.status(201).json({ saved: true, message: 'Saved to wishlist.' });
  } catch (err) {
    next(err);
  }
});

export default router;
