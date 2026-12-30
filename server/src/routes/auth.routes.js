import express from 'express';
import { z } from 'zod';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  email: z.string().email('Valid email address is required'),
  college: z.string().min(2, 'College/university is required'),
  studentId: z.string().min(2, 'Student ID is required'),
  department: z.string().min(2, 'Department is required'),
  yearOfStudy: z.enum(['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate', 'PhD']),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

function sanitizeUser(user) {
  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    college: user.college,
    studentId: user.studentId,
    department: user.department,
    yearOfStudy: user.yearOfStudy,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    campusLocation: user.campusLocation,
    verificationStatus: user.verificationStatus,
    verificationEmail: user.verificationEmail,
    verificationNote: user.verificationNote,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    completedExchanges: user.completedExchanges,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      ...data,
      email: data.email.toLowerCase(),
      role: 'student',
      verificationStatus: 'unverified',
    });

    await createNotification({
      user: user._id,
      type: 'verification',
      title: 'Verify your student status',
      message: 'Submit your college email in Profile Settings to earn a Verified Student badge.',
      link: '/dashboard/settings',
    });

    const token = signToken(user._id, user.role);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been suspended by an administrator.' });
    }
    user.lastSeen = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id, user.role);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PATCH /api/auth/me
router.patch('/me', protect, async (req, res, next) => {
  try {
    const schema = z.object({
      fullName: z.string().min(2).max(100).optional(),
      bio: z.string().max(400).optional(),
      campusLocation: z.string().max(120).optional(),
      department: z.string().min(2).max(100).optional(),
      yearOfStudy: z.enum(['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate', 'PhD']).optional(),
      avatar: z.string().max(500).optional(),
    });
    const updates = schema.parse(req.body);
    Object.assign(req.user, updates);
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/verify-request
router.post('/verify-request', protect, async (req, res, next) => {
  try {
    const schema = z.object({
      collegeEmail: z.string().email('Enter a valid college email address'),
      note: z.string().max(300).optional(),
    });
    const { collegeEmail, note } = schema.parse(req.body);
    const domain = collegeEmail.split('@')[1]?.toLowerCase() || '';
    const isAcademicDomain = /\.(edu|ac\.[a-z]{2}|edu\.[a-z]{2})$/.test(domain);
    if (!isAcademicDomain) {
      return res.status(400).json({
        message: 'Please provide an institutional email ending in .edu, .ac.*, or .edu.*',
      });
    }

    req.user.verificationEmail = collegeEmail.toLowerCase();
    req.user.verificationNote = note || '';
    req.user.verificationStatus = 'pending';
    req.user.verificationRequestedAt = new Date();
    await req.user.save();

    await createNotification({
      user: req.user._id,
      type: 'verification',
      title: 'Verification request submitted',
      message: `Your student verification for ${collegeEmail} is now pending admin review.`,
      link: '/dashboard/settings',
    });

    res.json({
      message: 'Verification request submitted. An administrator will review your institutional email.',
      user: sanitizeUser(req.user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const schema = z.object({ email: z.string().email() });
    schema.parse(req.body);
    res.json({
      message: 'If an email provider is configured, password reset instructions will be sent to your inbox.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
