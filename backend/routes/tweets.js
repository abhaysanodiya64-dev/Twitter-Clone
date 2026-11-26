const express = require('express');
const Tweet = require('../models/Tweet');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const authorFields = 'name username avatar verified';

const populateTweetQuery = (query) =>
  query
    .populate('author', authorFields)
    .populate({
      path: 'replyTo',
      select: 'content author createdAt',
      populate: { path: 'author', select: authorFields },
    });

const extractHashtags = (text = '') => {
  const matches = text.match(/#([a-zA-Z0-9_]+)/g) || [];
  return [...new Set(matches.map((tag) => tag.slice(1).toLowerCase()))];
};

// GET /api/tweets/feed?type=foryou|following&page=1&limit=20
router.get('/feed', optionalAuth, async (req, res, next) => {
  try {
    const type = req.query.type === 'following' ? 'following' : 'foryou';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { replyTo: null };

    if (type === 'following') {
      if (!req.user) {
        return res.status(401).json({ message: 'Sign in to see your Following feed' });
      }
      const followingIds = [...req.user.following, req.user._id];
      filter.$or = [
        { author: { $in: followingIds } },
        { retweets: { $in: followingIds } },
      ];
    }

    const [tweets, total] = await Promise.all([
      populateTweetQuery(
        Tweet.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
      ),
      Tweet.countDocuments(filter),
    ]);

    res.json({
      tweets,
      page,
      hasMore: skip + tweets.length < total,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/tweets/trending
router.get('/trending', async (req, res, next) => {
  try {
    const trends = await Tweet.aggregate([
      { $match: { hashtags: { $exists: true, $ne: [] } } },
      { $unwind: '$hashtags' },
      { $group: { _id: '$hashtags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 8 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);

    res.json({ trends });
  } catch (error) {
    next(error);
  }
});

// GET /api/tweets/explore?q=...&tag=...
router.get('/explore', async (req, res, next) => {
  try {
    const { q = '', tag = '' } = req.query;
    const filter = {};

    if (tag.trim()) {
      filter.hashtags = tag.trim().toLowerCase().replace(/^#/, '');
    } else if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ content: regex }, { hashtags: regex }];
    } else {
      filter.replyTo = null;
    }

    const tweets = await populateTweetQuery(
      Tweet.find(filter).sort({ createdAt: -1 }).limit(30)
    );

    res.json({ tweets });
  } catch (error) {
    next(error);
  }
});

// GET /api/tweets/bookmarks/all
router.get('/bookmarks/all', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('bookmarks');
    const tweets = await populateTweetQuery(
      Tweet.find({ _id: { $in: user.bookmarks } }).sort({ createdAt: -1 })
    );

    res.json({ tweets });
  } catch (error) {
    next(error);
  }
});

// GET /api/tweets/:id
router.get('/:id', async (req, res, next) => {
  try {
    const tweet = await populateTweetQuery(
      Tweet.findByIdAndUpdate(
        req.params.id,
        { $inc: { views: 1 } },
        { new: true }
      )
    );

    if (!tweet) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const replies = await populateTweetQuery(
      Tweet.find({ replyTo: tweet._id }).sort({ createdAt: 1 })
    );

    res.json({ tweet, replies });
  } catch (error) {
    next(error);
  }
});

// POST /api/tweets
router.post('/', protect, upload.single('media'), async (req, res, next) => {
  try {
    const content = (req.body.content || '').trim();
    const replyTo = req.body.replyTo || null;
    const mediaPath = req.file
      ? `/uploads/${req.file.filename}`
      : (req.body.mediaUrl || '').trim();

    if (!content && !mediaPath) {
      return res.status(400).json({ message: 'Post must contain text or an image' });
    }

    if (content.length > 280) {
      return res.status(400).json({ message: 'Post cannot exceed 280 characters' });
    }

    let parentTweet = null;
    if (replyTo) {
      parentTweet = await Tweet.findById(replyTo);
      if (!parentTweet) {
        return res.status(404).json({ message: 'Parent post not found' });
      }
    }

    const hashtags = extractHashtags(content);
    const created = await Tweet.create({
      author: req.user._id,
      content,
      media: mediaPath,
      hashtags,
      replyTo: parentTweet ? parentTweet._id : null,
    });

    if (parentTweet) {
      await Tweet.findByIdAndUpdate(parentTweet._id, { $inc: { repliesCount: 1 } });
      if (parentTweet.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: parentTweet.author,
          sender: req.user._id,
          type: 'reply',
          tweet: created._id,
        });
      }
    }

    const tweet = await populateTweetQuery(Tweet.findById(created._id));
    res.status(201).json({ tweet });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tweets/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (tweet.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts' });
    }

    if (tweet.replyTo) {
      await Tweet.findByIdAndUpdate(tweet.replyTo, { $inc: { repliesCount: -1 } });
    }

    await Promise.all([
      Tweet.deleteMany({ replyTo: tweet._id }),
      Notification.deleteMany({ tweet: tweet._id }),
      tweet.deleteOne(),
    ]);

    res.json({ message: 'Post deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
});

// PUT /api/tweets/:id/like
router.put('/:id/like', protect, async (req, res, next) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user._id;
    const alreadyLiked = tweet.likes.some((id) => id.equals(userId));

    if (alreadyLiked) {
      tweet.likes.pull(userId);
      await Notification.deleteOne({
        recipient: tweet.author,
        sender: userId,
        type: 'like',
        tweet: tweet._id,
      });
    } else {
      tweet.likes.push(userId);
      if (!tweet.author.equals(userId)) {
        await Notification.findOneAndUpdate(
          {
            recipient: tweet.author,
            sender: userId,
            type: 'like',
            tweet: tweet._id,
          },
          { read: false },
          { upsert: true, new: true }
        );
      }
    }

    await tweet.save();
    res.json({ likes: tweet.likes, liked: !alreadyLiked });
  } catch (error) {
    next(error);
  }
});

// PUT /api/tweets/:id/retweet
router.put('/:id/retweet', protect, async (req, res, next) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user._id;
    const alreadyRetweeted = tweet.retweets.some((id) => id.equals(userId));

    if (alreadyRetweeted) {
      tweet.retweets.pull(userId);
      await Notification.deleteOne({
        recipient: tweet.author,
        sender: userId,
        type: 'retweet',
        tweet: tweet._id,
      });
    } else {
      tweet.retweets.push(userId);
      if (!tweet.author.equals(userId)) {
        await Notification.findOneAndUpdate(
          {
            recipient: tweet.author,
            sender: userId,
            type: 'retweet',
            tweet: tweet._id,
          },
          { read: false },
          { upsert: true, new: true }
        );
      }
    }

    await tweet.save();
    res.json({ retweets: tweet.retweets, retweeted: !alreadyRetweeted });
  } catch (error) {
    next(error);
  }
});

// PUT /api/tweets/:id/bookmark
router.put('/:id/bookmark', protect, async (req, res, next) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const user = await User.findById(req.user._id);
    const alreadySaved = user.bookmarks.some((id) => id.equals(tweet._id));

    if (alreadySaved) {
      user.bookmarks.pull(tweet._id);
    } else {
      user.bookmarks.push(tweet._id);
    }

    await user.save();
    res.json({ bookmarks: user.bookmarks, bookmarked: !alreadySaved });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
