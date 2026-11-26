require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Tweet = require('./models/Tweet');
const Notification = require('./models/Notification');
const Message = require('./models/Message');

const seedData = async () => {
  await connectDB();

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Tweet.deleteMany({}),
    Notification.deleteMany({}),
    Message.deleteMany({}),
  ]);

  console.log('[Seed] Creating demo users...');
  const users = await User.create([
    {
      name: 'Raj Kumar',
      username: 'rajkumar',
      email: 'demo@xclone.dev',
      password: 'password123',
      bio: 'Full-Stack MERN Developer | Building scalable web apps with MongoDB Atlas & React.',
      location: 'India',
      website: 'https://github.com',
      verified: true,
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=RajKumar',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Aarav Sharma',
      username: 'aarav_dev',
      email: 'aarav@xclone.dev',
      password: 'password123',
      bio: 'Cloud & Distributed Systems enthusiast. Express + Node.js enjoyer.',
      location: 'Bengaluru, IN',
      verified: true,
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Priya Nair',
      username: 'priya_ui',
      email: 'priya@xclone.dev',
      password: 'password123',
      bio: 'UI/UX Designer & React Developer crafting clean interfaces with Tailwind CSS.',
      location: 'Mumbai, IN',
      verified: false,
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Priya',
      coverImage: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'MongoDB Builders',
      username: 'mongodb_devs',
      email: 'atlas@xclone.dev',
      password: 'password123',
      bio: 'Tips, schema patterns, and aggregation tricks for MongoDB Atlas developers.',
      location: 'Cloud',
      verified: true,
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=MongoDB',
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    },
  ]);

  const [raj, aarav, priya, mongo] = users;

  // Set up follow relationships
  raj.following.push(aarav._id, priya._id, mongo._id);
  aarav.followers.push(raj._id, priya._id);
  aarav.following.push(raj._id, mongo._id);
  priya.followers.push(raj._id, aarav._id);
  priya.following.push(raj._id, aarav._id);
  mongo.followers.push(raj._id, aarav._id);

  await Promise.all(users.map((u) => u.save()));

  console.log('[Seed] Creating tweets, replies, and trends...');
  const t1 = await Tweet.create({
    author: raj._id,
    content: 'Just launched our MERN Stack Twitter Clone major project connected to MongoDB Atlas! Full auth, feeds, replies, bookmarks, notifications & DMs. #MERN #MongoDBAtlas #MajorProject',
    hashtags: ['mern', 'mongodbatlas', 'majorproject'],
    likes: [aarav._id, priya._id, mongo._id],
    retweets: [aarav._id],
    views: 248,
  });

  const t2 = await Tweet.create({
    author: priya._id,
    content: 'Clean dark-mode UI with Tailwind CSS makes timelines so pleasant to read. What theme do you prefer: Lights Out, Dim, or Light? #React #TailwindCSS #WebDev',
    hashtags: ['react', 'tailwindcss', 'webdev'],
    media: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    likes: [raj._id, aarav._id],
    retweets: [raj._id],
    views: 194,
  });

  const t3 = await Tweet.create({
    author: mongo._id,
    content: 'Pro tip for social apps on #MongoDBAtlas: index { author: 1, createdAt: -1 } on your posts collection so home timelines stay lightning fast as data grows! #Database #MERN',
    hashtags: ['mongodbatlas', 'database', 'mern'],
    likes: [raj._id, aarav._id, priya._id],
    retweets: [raj._id, priya._id],
    views: 412,
  });

  const t4 = await Tweet.create({
    author: aarav._id,
    content: 'JWT authentication + Mongoose schema validation + Multer media uploads = rock-solid Express REST API. #NodeJS #JavaScript #WebDev',
    hashtags: ['nodejs', 'javascript', 'webdev'],
    likes: [raj._id],
    views: 118,
  });

  const reply1 = await Tweet.create({
    author: aarav._id,
    content: 'Awesome work @rajkumar! The trending hashtags aggregation pipeline looks super clean.',
    hashtags: [],
    replyTo: t1._id,
    likes: [raj._id],
    views: 56,
  });

  await Tweet.findByIdAndUpdate(t1._id, { repliesCount: 1 });

  raj.bookmarks.push(t3._id);
  await raj.save();

  await Notification.create([
    { recipient: raj._id, sender: aarav._id, type: 'reply', tweet: reply1._id, read: false },
    { recipient: raj._id, sender: priya._id, type: 'like', tweet: t1._id, read: false },
    { recipient: raj._id, sender: aarav._id, type: 'follow', read: true },
  ]);

  await Message.create([
    {
      sender: priya._id,
      recipient: raj._id,
      text: 'Hey Raj! Tested the new Twitter Clone UI—responsive layout looks great on mobile too.',
      read: false,
    },
    {
      sender: raj._id,
      recipient: priya._id,
      text: 'Thanks Priya! Next up is polishing the presentation slides for our major project demo.',
      read: true,
    },
  ]);

  console.log('\n[Seed] Completed successfully!');
  console.log('Demo Login -> Email: demo@xclone.dev | Password: password123\n');
  await mongoose.disconnect();
};

seedData().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
