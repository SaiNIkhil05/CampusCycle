import express from 'express';
import { z } from 'zod';
import Report from '../models/Report.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// POST /api/reports
router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({
      targetType: z.enum(['listing', 'user']),
      targetId: z.string().min(1),
      reason: z.string().min(3).max(120),
      details: z.string().max(1000).optional().default(''),
    });
    const { targetType, targetId, reason, details } = schema.parse(req.body);

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetListing: targetType === 'listing' ? targetId : undefined,
      targetUser: targetType === 'user' ? targetId : undefined,
      reason,
      details,
    });

    res.status(201).json({ message: 'Report submitted. Our moderation team will review it shortly.', report });
  } catch (err) {
    next(err);
  }
});

export default router;
