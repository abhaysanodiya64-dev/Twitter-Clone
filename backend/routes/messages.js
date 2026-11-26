const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/conversations
router.get('/conversations', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name username avatar verified')
      .populate('recipient', 'name username avatar verified');

    const partnersMap = new Map();

    for (const msg of messages) {
      const isSender = msg.sender._id.equals(userId);
      const partner = isSender ? msg.recipient : msg.sender;
      const key = partner._id.toString();

      if (!partnersMap.has(key)) {
        partnersMap.set(key, {
          user: partner,
          lastMessage: msg,
          unreadCount: !isSender && !msg.read ? 1 : 0,
        });
      } else if (!isSender && !msg.read) {
        partnersMap.get(key).unreadCount += 1;
      }
    }

    res.json({ conversations: Array.from(partnersMap.values()) });
  } catch (error) {
    next(error);
  }
});

// GET /api/messages/:userId
router.get('/:userId', protect, async (req, res, next) => {
  try {
    const currentId = req.user._id;
    const otherId = req.params.userId;

    const partner = await User.findById(otherId).select('name username avatar bio verified');
    if (!partner) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Message.updateMany(
      { sender: otherId, recipient: currentId, read: false },
      { $set: { read: true } }
    );

    const messages = await Message.find({
      $or: [
        { sender: currentId, recipient: otherId },
        { sender: otherId, recipient: currentId },
      ],
    }).sort({ createdAt: 1 });

    res.json({ partner, messages });
  } catch (error) {
    next(error);
  }
});

// POST /api/messages/:userId
router.post('/:userId', protect, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const partner = await User.findById(req.params.userId).select('_id');
    if (!partner) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient: partner._id,
      text,
    });

    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
