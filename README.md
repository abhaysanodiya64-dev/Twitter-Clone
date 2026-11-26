# X / Twitter Clone — MERN Major Project

A full-stack **Twitter (X) Clone** built using the **MERN Stack** (**MongoDB Atlas**, **Express.js**, **React**, **Node.js**) with Tailwind CSS, JWT Authentication, Image Uploads, Trending Hashtag Aggregation, Notifications, Bookmarks, and Direct Messaging.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose ODM, JSON Web Tokens (JWT), Bcryptjs, Multer
- **Database:** MongoDB Atlas (Cloud NoSQL Database)

---

## Core Features

1. **Authentication & Security**
   - Register / Login using Email or Username with hashed passwords (`bcryptjs`) and JWT Bearer tokens.
   - Persistent authenticated sessions and protected routes.
2. **Home Timeline & Post Composer**
   - **For You** and **Following** feed tabs with pagination ("Load more").
   - 280-character post composer with live circular character ring, quick emojis, and image upload (`multer`).
   - Automatic `#hashtag` and `@mention` link highlighting.
3. **Tweet Interactions & Thread View**
   - Like, Repost (Retweet), Reply (nested conversation threads), Bookmark, View counter, and Delete own post.
4. **Explore & Live Trending Hashtags**
   - Search posts by keyword or `#hashtag`, search people, and view live **What's happening** trends computed via MongoDB Aggregation Pipeline (`$unwind`, `$group`, `$sort`).
5. **User Profiles & Connections**
   - Cover banner & avatar upload, editable bio/location/website, Follow/Unfollow toggle, and **Posts / Replies / Media / Likes** tabs.
6. **Notifications & Direct Messages**
   - Automatic notifications on Likes, Replies, Reposts, and Follows with unread counter & "Mark all read".
   - 1-on-1 Direct Messaging inbox stored in MongoDB.
7. **Theme Switcher & Responsive Design**
   - Switch between **Lights Out (Dark)**, **Dim**, and **Light** modes; mobile bottom navigation bar.

---

## Project Structure

```text
Twitter clone/
├── backend/
│   ├── config/db.js            # MongoDB Atlas connection handler
│   ├── middleware/auth.js      # JWT authentication middleware
│   ├── middleware/upload.js    # Multer image upload config
│   ├── models/                 # Mongoose schemas (User, Tweet, Notification, Message)
│   ├── routes/                 # REST API routes (auth, tweets, users, notifications, messages)
│   ├── uploads/                # Uploaded media files
│   ├── seed.js                 # Sample data seeder for MongoDB Atlas
│   ├── server.js               # Express entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/         # Layout, TweetCard, TweetComposer, EditProfileModal, Avatar
    │   ├── context/            # AuthContext, ThemeContext, ToastContext
    │   ├── pages/              # Home, Explore, Notifications, Messages, Bookmarks, Profile, Thread, Auth
    │   └── utils/api.js        # Axios client & helpers
    └── vite.config.js
```

---

## MongoDB Atlas Setup Guide

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0 Cluster**.
2. In **Database Access**, create a database user (username + password).
3. In **Network Access**, click **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)** for development.
4. Click **Connect** → **Drivers** → copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/twitter_clone?retryWrites=true&w=majority
   ```
5. Paste this URI into `backend/.env` as `MONGO_URI=...`.

---

## Running Locally

### 1. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables
Edit `backend/.env` and set your MongoDB Atlas `MONGO_URI` and `JWT_SECRET`.

### 3. (Optional) Seed Demo Data into MongoDB Atlas
```bash
cd backend
npm run seed
```
Demo login created by seed script:
- **Email:** `demo@xclone.dev`
- **Password:** `password123`

### 4. Start Backend & Frontend
In Terminal 1 (Backend on port `5000`):
```bash
cd backend
npm run dev
```
In Terminal 2 (Frontend on port `5173`):
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser!

---

## REST API Endpoints Summary

| Module | Method & Endpoint | Description |
| :--- | :--- | :--- |
| Auth | `POST /api/auth/register` | Register a new user |
| Auth | `POST /api/auth/login` | Login with email/username & password |
| Auth | `GET /api/auth/me` | Get authenticated user profile |
| Tweets | `GET /api/tweets/feed` | Get paginated For You / Following timeline |
| Tweets | `GET /api/tweets/trending` | Get top trending hashtags |
| Tweets | `GET /api/tweets/explore` | Search posts or filter by `#tag` |
| Tweets | `POST /api/tweets` | Create post or reply (supports image upload) |
| Tweets | `PUT /api/tweets/:id/like` | Toggle like |
| Tweets | `PUT /api/tweets/:id/retweet` | Toggle repost |
| Tweets | `PUT /api/tweets/:id/bookmark` | Toggle bookmark |
| Users | `GET /api/users/:username` | Get user profile & post count |
| Users | `PUT /api/users/profile` | Update profile details, avatar, cover image |
| Users | `PUT /api/users/:id/follow` | Follow / unfollow a user |
| Notifications | `GET /api/notifications` | Get user notifications & unread count |
| Messages | `GET /api/messages/conversations` | List DM conversations |
| Messages | `POST /api/messages/:userId` | Send direct message |
