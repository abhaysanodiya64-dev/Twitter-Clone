const mongoose = require('mongoose');

const tweetSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: 280,
      default: '',
    },
    media: {
      type: String,
      default: '',
    },
    hashtags: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    retweets: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    // If this tweet is a reply to another tweet
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tweet',
      default: null,
    },
    // Denormalized count for fast display
    repliesCount: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

tweetSchema.index({ content: 'text', hashtags: 'text' });
tweetSchema.index({ author: 1, createdAt: -1 });
tweetSchema.index({ replyTo: 1, createdAt: 1 });

module.exports = mongoose.model('Tweet', tweetSchema);
