import express from 'express';
import { z } from 'zod';
import Request from '../models/Request.js';
import Listing from '../models/Listing.js';
import Exchange from '../models/Exchange.js';
import { protect } from '../middleware/auth.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();
router.use(protect);

// GET /api/requests — incoming & outgoing
router.get('/', async (req, res, next) => {
  try {
    const [incoming, outgoing] = await Promise.all([
      Request.find({ owner: req.user._id })
        .populate('listing', 'title images price exchangeType status campus pickupLocation')
        .populate('requester', 'fullName avatar verificationStatus department yearOfStudy ratingAvg')
        .sort({ createdAt: -1 }),
      Request.find({ requester: req.user._id })
        .populate('listing', 'title images price exchangeType status campus pickupLocation')
        .populate('owner', 'fullName avatar verificationStatus department yearOfStudy ratingAvg')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ incoming, outgoing });
  } catch (err) {
    next(err);
  }
});

// POST /api/requests
router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({
      listingId: z.string().min(1),
      offerPrice: z.coerce.number().min(0).optional().default(0),
      duration: z.string().max(80).optional().default(''),
      message: z.string().min(3, 'Please add a short message').max(1000),
    });
    const { listingId, offerPrice, duration, message } = schema.parse(req.body);

    const listing = await Listing.findById(listingId);
    if (!listing || listing.status === 'removed') {
      return res.status(404).json({ message: 'Listing not found.' });
    }
    if (listing.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot send a request on your own listing.' });
    }

    const request = await Request.create({
      listing: listing._id,
      requester: req.user._id,
      owner: listing.seller,
      type: listing.exchangeType,
      offerPrice: offerPrice || listing.price || 0,
      duration,
      message,
      status: 'pending',
    });

    await createNotification({
      user: listing.seller,
      type: 'request',
      title: 'New exchange request',
      message: `${req.user.fullName} sent a request for "${listing.title}".`,
      link: '/dashboard/requests',
    });

    await request.populate('listing', 'title images price exchangeType');
    res.status(201).json({ request });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/requests/:id/respond
router.patch('/:id/respond', async (req, res, next) => {
  try {
    const schema = z.object({
      action: z.enum(['accept', 'reject', 'cancel']),
      responseNote: z.string().max(500).optional().default(''),
    });
    const { action, responseNote } = schema.parse(req.body);

    const request = await Request.findById(req.params.id).populate('listing');
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    const isOwner = request.owner.toString() === req.user._id.toString();
    const isRequester = request.requester.toString() === req.user._id.toString();

    if (action === 'cancel' && !isRequester) {
      return res.status(403).json({ message: 'Only the requester can cancel this request.' });
    }
    if ((action === 'accept' || action === 'reject') && !isOwner) {
      return res.status(403).json({ message: 'Only the listing owner can accept or reject.' });
    }

    request.status = action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'cancelled';
    if (responseNote) request.responseNote = responseNote;
    await request.save();

    if (action === 'accept') {
      await Exchange.create({
        listing: request.listing._id,
        request: request._id,
        provider: request.owner,
        receiver: request.requester,
        exchangeType: request.type,
        agreedPrice: request.offerPrice || request.listing.price || 0,
        meetupLocation: request.listing.pickupLocation || request.listing.campus,
        status: 'scheduled',
      });

      await Listing.findByIdAndUpdate(request.listing._id, { status: 'reserved' });

      await createNotification({
        user: request.requester,
        type: 'exchange',
        title: 'Request accepted!',
        message: `${req.user.fullName} accepted your request for "${request.listing.title}". Confirm your exchange once you meet!`,
        link: '/dashboard/exchanges',
      });
    } else if (action === 'reject') {
      await createNotification({
        user: request.requester,
        type: 'request',
        title: 'Request declined',
        message: `Your request for "${request.listing.title}" was declined.`,
        link: '/dashboard/requests',
      });
    }

    res.json({ request });
  } catch (err) {
    next(err);
  }
});

export default router;
