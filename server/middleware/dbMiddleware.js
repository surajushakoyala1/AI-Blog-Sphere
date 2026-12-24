import connectDB, { isDbConnected } from '../config/db.js';

// Ensure DB connection on serverless cold starts, then fail fast with 503 if unavailable
export const requireDB = async (_req, res, next) => {
  if (!isDbConnected()) {
    await connectDB();
  }

  if (!isDbConnected()) {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Configure a valid MONGODB_URI in environment variables.',
    });
  }

  return next();
};
