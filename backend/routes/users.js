const express = require('express');
const User = require('../models/User');
const Tweet = require('../models/Tweet');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const authorFields = 'name username avatar verified';

// GET /api/users/suggestions
router.get('/suggestions', protect, async (req, res, next) => {
  try {
    const excluded = [req.user._id, ...req.user.following];
    const users = await User.find({ _id: { $nin: excluded } })
      .select('name username avatar bio verified followers')
      .limit(5);

    res.json({ users });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/search?q=...
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      const users = await User.find()
        .select('name username avatar bio verified followers')
        .limit(10);
      return res.json({ users });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const users = await User.find({
      $or: [{ name: regex }, { username: regex }, { bio: regex }],
    })
      .select('name username avatar bio verified followers')
      .limit(15);

    res.json({ users });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/profile
router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const updates = {};
      const { name, bio, location, website } = req.body;

      if (name !== undefined) updates.name = name.trim().slice(0, 50);
      if (bio !== undefined) updates.bio = bio.trim().slice(0, 160);
      if (location !== undefined) updates.location = location.trim().slice(0, 50);
      if (website !== undefined) updates.website = website.trim().slice(0, 100);

      if (req.files?.avatar?.[0]) {
        updates.avatar = `/uploads/${req.files.avatar[0].filename}`;
      }
      if (req.files?.coverImage?.[0]) {
        updates.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
      }

      const user = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
      }).select('-password');

      res.json({ user });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/users/:username
router.get('/:username', async (req, res, next) => {
  try {
    const user = await User.findOne({
      username: req.params.username.toLowerCase(),
    }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const postsCount = await Tweet.countDocuments({ author: user._id, replyTo: null });
    res.json({ user, postsCount });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:username/tweets?tab=posts|replies|media|likes
router.get('/:username/tweets', async (req, res, next) => {
  try {
    const user = await User.findOne({
      username: req.params.username.toLowerCase(),
    }).select('_id');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const tab = req.query.tab || 'posts';
    let filter = { author: user._id, replyTo: null };

    if (tab === 'replies') {
      filter = { author: user._id, replyTo: { $ne: null } };
    } else if (tab === 'media') {
      filter = { author: user._id, media: { $ne: '' } };
    } else if (tab === 'likes') {
      filter = { likes: user._id };
    } else {
      filter = {
        $or: [
          { author: user._id, replyTo: null },
          { retweets: user._id },
        ],
      };
    }

    const tweets = await Tweet.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('author', authorFields)
      .populate({
        path: 'replyTo',
        select: 'content author createdAt',
        populate: { path: 'author', select: authorFields },
      });

    res.json({ tweets });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:username/connections
router.get('/:username/connections', async (req, res, next) => {
  try {
    const user = await User.findOne({
      username: req.params.username.toLowerCase(),
    })
      .populate('followers', 'name username avatar bio verified')
      .populate('following', 'name username avatar bio verified');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      followers: user.followers,
      following: user.following,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id/follow
router.put('/:id/follow', protect, async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(req.user._id);
    const isFollowing = currentUser.following.some((id) => id.equals(targetUser._id));

    if (isFollowing) {
      currentUser.following.pull(targetUser._id);
      targetUser.followers.pull(currentUser._id);
      await Notification.deleteOne({
        recipient: targetUser._id,
        sender: currentUser._id,
        type: 'follow',
      });
    } else {
      currentUser.following.push(targetUser._id);
      targetUser.followers.push(currentUser._id);
      await Notification.findOneAndUpdate(
        {
          recipient: targetUser._id,
          sender: currentUser._id,
          type: 'follow',
        },
        { read: false },
        { upsert: true, new: true }
      );
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({
      following: !isFollowing,
      followersCount: targetUser.followers.length,
      currentUserFollowing: currentUser.following,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
