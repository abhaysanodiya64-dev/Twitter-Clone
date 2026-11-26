const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    console.error('\n[MongoDB Atlas] MONGO_URI is not configured yet.');
    console.error('Please update backend/.env with your MongoDB Atlas connection string.');
    console.error('Example: mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/twitter_clone?retryWrites=true&w=majority\n');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[MongoDB Atlas] Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  } catch (error) {
    console.error(`[MongoDB Atlas] Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
