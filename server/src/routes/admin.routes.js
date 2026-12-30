import express from 'express';
import { z } from 'zod';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Exchange from '../models/Exchange.js';
import Report from '../models/Report.js';
import Category from '../models/Category.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();
// Strictly enforce admin role on the backend for every route in this router
router.use(protect, requireAdmin);

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalStudents,
      verifiedStudents,
      pendingVerifications,
      totalListings,
      activeListings,
      activeExchanges,
      completedExchanges,
      pendingReports,
      reportedUsers,
      reportedListings,
      categoryBreakdown,
      exchangeTypeBreakdown,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', verificationStatus: 'verified' }),
      User.countDocuments({ role: 'student', verificationStatus: 'pending' }),
      Listing.countDocuments({ status: { $ne: 'removed' } }),
      Listing.countDocuments({ status: 'available' }),
      Exchange.countDocuments({ status: 'scheduled' }),
      Exchange.countDocuments({ status: 'completed' }),
      Report.countDocuments({ status: 'pending' }),
      Report.countDocuments({ targetType: 'user', status: 'pending' }),
      Report.countDocuments({ targetType: 'listing', status: 'pending' }),
      Listing.aggregate([
        { $match: { status: { $ne: 'removed' } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Listing.aggregate([
        { $match: { status: { $ne: 'removed' } } },
        { $group: { _id: '$exchangeType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      metrics: {
        totalStudents,
        verifiedStudents,
        pendingVerifications,
        totalListings,
        activeListings,
        activeExchanges,
        completedExchanges,
        pendingReports,
        reportedUsers,
        reportedListings,
      },
      categoryBreakdown: categoryBreakdown.map((c) => ({ name: c._id, count: c.count })),
      exchangeTypeBreakdown: exchangeTypeBreakdown.map((e) => ({ name: e._id, count: e.count })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users
router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id
router.patch('/users/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      verificationStatus: z.enum(['unverified', 'pending', 'verified', 'rejected']).optional(),
      isActive: z.boolean().optional(),
      verificationNote: z.string().max(300).optional(),
    });
    const updates = schema.parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (updates.verificationStatus) {
      user.verificationStatus = updates.verificationStatus;
      if (updates.verificationStatus === 'verified') user.verifiedAt = new Date();
      await createNotification({
        user: user._id,
        type: 'verification',
        title: `Verification ${updates.verificationStatus}`,
        message:
          updates.verificationStatus === 'verified'
            ? 'Your student identity has been verified! You now display a Verified Student badge.'
            : updates.verificationNote || `Your verification status was updated to ${updates.verificationStatus}.`,
        link: '/dashboard/settings',
      });
    }
    if (updates.isActive !== undefined) user.isActive = updates.isActive;
    if (updates.verificationNote !== undefined) user.verificationNote = updates.verificationNote;

    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/listings
router.get('/listings', async (_req, res, next) => {
  try {
    const listings = await Listing.find()
      .populate('seller', 'fullName email college verificationStatus')
      .sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/listings/:id
router.patch('/listings/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['available', 'reserved', 'exchanged', 'unavailable', 'removed']).optional(),
      isFeatured: z.boolean().optional(),
    });
    const updates = schema.parse(req.body);
    const listing = await Listing.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!listing) return res.status(404).json({ message: 'Listing not found.' });
    res.json({ listing });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports
router.get('/reports', async (_req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'fullName email')
      .populate('targetListing', 'title status seller')
      .populate('targetUser', 'fullName email isActive')
      .sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['pending', 'reviewed', 'resolved', 'dismissed']),
      resolutionNote: z.string().max(500).optional().default(''),
    });
    const { status, resolutionNote } = schema.parse(req.body);
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, resolutionNote, resolvedBy: req.user._id },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found.' });
    res.json({ report });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1, name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/categories
router.post('/categories', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2).max(60),
      icon: z.string().optional().default('Package'),
      description: z.string().max(200).optional().default(''),
    });
    const { name, icon, description } = schema.parse(req.body);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const category = await Category.create({ name, slug, icon, description });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/categories/:id
router.delete('/categories/:id', async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category removed.' });
  } catch (err) {
    next(err);
  }
});

export default router;
