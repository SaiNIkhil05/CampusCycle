import express from 'express';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js';
import { protect } from '../middleware/auth.js';
import { upload, processUploadedFiles } from '../middleware/upload.js';
import { createNotification } from '../utils/createNotification.js';

const router = express.Router();
router.use(protect);

// GET /api/messages/conversations
router.get('/conversations', async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'fullName avatar department verificationStatus lastSeen')
      .populate('listing', 'title images price exchangeType status campus')
      .sort({ lastMessageAt: -1 });

    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/conversations — find or create
router.post('/conversations', async (req, res, next) => {
  try {
    const { recipientId, listingId } = req.body;
    if (!recipientId) return res.status(400).json({ message: 'recipientId is required.' });
    if (recipientId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot start a conversation with yourself.' });
    }

    const query = {
      participants: { $all: [req.user._id, recipientId] },
    };
    if (listingId) query.listing = listingId;

    let conversation = await Conversation.findOne(query)
      .populate('participants', 'fullName avatar department verificationStatus lastSeen')
      .populate('listing', 'title images price exchangeType status campus');

    if (!conversation) {
      if (listingId) {
        const listingExists = await Listing.exists({ _id: listingId });
        if (!listingExists) return res.status(404).json({ message: 'Listing not found.' });
      }
      conversation = await Conversation.create({
        participants: [req.user._id, recipientId],
        listing: listingId || undefined,
        unreadCounts: {},
      });
      await conversation.populate('participants', 'fullName avatar department verificationStatus lastSeen');
      if (listingId) {
        await conversation.populate('listing', 'title images price exchangeType status campus');
      }
    }

    res.status(201).json({ conversation });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages/:conversationId
router.get('/:conversationId', async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found.' });

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) return res.status(403).json({ message: 'Access denied.' });

    const messages = await Message.find({ conversation: conversation._id })
      .populate('sender', 'fullName avatar')
      .sort({ createdAt: 1 });

    // Clear unread count for current user
    if (conversation.unreadCounts?.get(req.user._id.toString())) {
      conversation.unreadCounts.set(req.user._id.toString(), 0);
      await conversation.save();
    }

    await Message.updateMany(
      { conversation: conversation._id, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/:conversationId
router.post('/:conversationId', upload.single('image'), async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found.' });

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) return res.status(403).json({ message: 'Access denied.' });

    const text = (req.body.text || '').trim();
    let image = '';
    if (req.file) {
      const [url] = await processUploadedFiles([req.file]);
      image = url;
    }

    if (!text && !image) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      text,
      image,
      type: image ? 'image' : 'text',
      readBy: [req.user._id],
    });
    await message.populate('sender', 'fullName avatar');

    conversation.lastMessage = text || 'Sent an image';
    conversation.lastMessageSender = req.user._id;
    conversation.lastMessageAt = new Date();

    const otherId = conversation.participants.find(
      (p) => p.toString() !== req.user._id.toString()
    );
    if (otherId) {
      const currentUnread = conversation.unreadCounts.get(otherId.toString()) || 0;
      conversation.unreadCounts.set(otherId.toString(), currentUnread + 1);
      await createNotification({
        user: otherId,
        type: 'message',
        title: `New message from ${req.user.fullName}`,
        message: text || 'Sent an image attachment',
        link: `/messages?conversation=${conversation._id}`,
      });
    }
    await conversation.save();

    // Emit over Socket.IO if attached
    const io = req.app.get('io');
    if (io) {
      io.to(conversation._id.toString()).emit('message:new', message);
      if (otherId) {
        io.to(`user:${otherId.toString()}`).emit('conversation:updated', {
          conversationId: conversation._id.toString(),
          lastMessage: conversation.lastMessage,
          lastMessageAt: conversation.lastMessageAt,
        });
      }
    }

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

export default router;
