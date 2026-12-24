import { isDbConnected } from '../config/db.js';

// Fail fast with 503 instead of hanging on Mongoose buffering when DB is disconnected
export const requireDB = (_req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Configure a valid MONGODB_URI in server/.env and restart the server.',
    });
  }
  return next();
};
