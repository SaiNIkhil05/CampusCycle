import express from 'express';
import { z } from 'zod';
import Listing from '../models/Listing.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import Exchange from '../models/Exchange.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { upload, processUploadedFiles } from '../middleware/upload.js';

const router = express.Router();

const listingSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  category: z.string().min(2),
  condition: z.enum(['new', 'like-new', 'good', 'fair']),
  exchangeType: z.enum(['buy', 'sell', 'rent', 'borrow', 'lend', 'donate']),
  price: z.coerce.number().min(0).default(0),
  rentalDuration: z.string().max(80).optional().default(''),
  deposit: z.coerce.number().min(0).optional().default(0),
  campus: z.string().min(2).max(120),
  pickupLocation: z.string().min(2).max(160),
  contactPreference: z.enum(['chat', 'request-first']).optional().default('chat'),
  existingImages: z.array(z.string()).optional(),
});

// GET /api/listings/meta/stats — Honest platform counts from DB
router.get('/meta/stats', async (_req, res, next) => {
  try {
    const [studentsCount, listingsCount, exchangesCount, donatedCount, moneySavedAgg] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Listing.countDocuments({ status: { $ne: 'removed' } }),
      Exchange.countDocuments({ status: 'completed' }),
      Listing.countDocuments({ exchangeType: { $in: ['donate', 'lend'] }, status: { $ne: 'removed' } }),
      Exchange.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$agreedPrice' } } },
      ]),
    ]);

    res.json({
      isSeededDemo: true,
      studentsJoined: studentsCount,
      activeListings: listingsCount,
      itemsExchanged: exchangesCount,
      itemsReused: exchangesCount + donatedCount,
      moneySaved: moneySavedAgg[0]?.total || 0,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/meta/categories
router.get('/meta/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
    const counts = await Listing.aggregate([
      { $match: { status: 'available' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    res.json({
      categories: categories.map((cat) => ({
        ...cat.toObject(),
        listingCount: countMap[cat.name] || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const listings = await Listing.find({ seller: req.user._id, status: { $ne: 'removed' } })
      .sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      q,
      category,
      exchangeType,
      condition,
      minPrice,
      maxPrice,
      campus,
      status = 'available',
      featured,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (status === 'all') {
      filter.status = { $ne: 'removed' };
    } else {
      filter.status = status;
    }

    if (category && category !== 'all') filter.category = category;
    if (exchangeType && exchangeType !== 'all') {
      filter.exchangeType = { $in: String(exchangeType).split(',') };
    }
    if (condition && condition !== 'all') {
      filter.condition = { $in: String(condition).split(',') };
    }
    if (campus && campus !== 'all') {
      filter.campus = new RegExp(String(campus), 'i');
    }
    if (featured === 'true') filter.isFeatured = true;

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    if (q && String(q).trim()) {
      const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: rx },
        { description: rx },
        { category: rx },
        { campus: rx },
        { keywords: rx },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      popular: { views: -1 },
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(48, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Listing.find(filter)
        .populate('seller', 'fullName avatar college department yearOfStudy verificationStatus ratingAvg ratingCount completedExchanges')
        .sort(sortMap[sort] || sortMap.newest)
        .skip(skip)
        .limit(limitNum),
      Listing.countDocuments(filter),
    ]);

    res.json({
      listings,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'seller',
      'fullName avatar college department yearOfStudy campusLocation verificationStatus ratingAvg ratingCount completedExchanges createdAt'
    );
    if (!listing || listing.status === 'removed') {
      return res.status(404).json({ message: 'Listing not found.' });
    }

    // Increment view counter softly
    Listing.findByIdAndUpdate(listing._id, { $inc: { views: 1 } }).catch(() => {});

    const related = await Listing.find({
      _id: { $ne: listing._id },
      category: listing.category,
      status: 'available',
    })
      .populate('seller', 'fullName avatar verificationStatus')
      .limit(4);

    res.json({ listing, related });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings/upload
router.post('/upload', protect, upload.array('images', 6), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No image files uploaded.' });
    }
    const urls = await processUploadedFiles(req.files);
    res.status(201).json({ urls });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings
router.post('/', protect, upload.array('images', 6), async (req, res, next) => {
  try {
    const raw = { ...req.body };
    if (typeof raw.existingImages === 'string') {
      try {
        raw.existingImages = JSON.parse(raw.existingImages);
      } catch {
        raw.existingImages = [raw.existingImages];
      }
    }
    const data = listingSchema.parse(raw);
    const uploadedUrls = req.files?.length ? await processUploadedFiles(req.files) : [];
    const images = [...(data.existingImages || []), ...uploadedUrls];

    const keywords = [
      ...data.title.toLowerCase().split(/\s+/),
      data.category.toLowerCase(),
      data.exchangeType,
    ]
      .filter((w) => w.length > 2)
      .slice(0, 12);

    const listing = await Listing.create({
      title: data.title,
      description: data.description,
      category: data.category,
      condition: data.condition,
      exchangeType: data.exchangeType,
      price: ['donate', 'lend', 'borrow'].includes(data.exchangeType) ? 0 : data.price,
      rentalDuration: data.rentalDuration,
      deposit: data.deposit,
      campus: data.campus,
      pickupLocation: data.pickupLocation,
      contactPreference: data.contactPreference,
      images,
      keywords,
      seller: req.user._id,
    });

    await listing.populate('seller', 'fullName avatar verificationStatus');
    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/listings/:id
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing || listing.status === 'removed') {
      return res.status(404).json({ message: 'Listing not found.' });
    }
    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own listings.' });
    }

    const allowed = [
      'title',
      'description',
      'category',
      'condition',
      'exchangeType',
      'price',
      'rentalDuration',
      'deposit',
      'campus',
      'pickupLocation',
      'contactPreference',
      'status',
      'images',
    ];
    for (const key of allowed) {
      if (req.body[key] !== undefined) listing[key] = req.body[key];
    }
    await listing.save();
    res.json({ listing });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/listings/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found.' });
    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own listings.' });
    }
    listing.status = 'removed';
    await listing.save();
    res.json({ message: 'Listing deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
