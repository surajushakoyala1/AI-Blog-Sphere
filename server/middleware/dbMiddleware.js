import connectDB, { getLastDbError, isDbConnected, isMongoUriConfigured } from '../config/db.js';

// Ensure DB connection on serverless cold starts, then fail fast with an accurate 503 message
export const requireDB = async (_req, res, next) => {
  if (!isDbConnected()) {
    await connectDB();
  }

  if (!isDbConnected()) {
    const configured = isMongoUriConfigured(process.env.MONGODB_URI);
    const reason = getLastDbError();

    return res.status(503).json({
      success: false,
      message: configured
        ? `Unable to reach MongoDB Atlas (${reason || 'connection timeout'}). Please try again or check Atlas Network Access (0.0.0.0/0).`
        : 'Database is not configured. Set a valid MONGODB_URI in environment variables.',
    });
  }

  return next();
};
