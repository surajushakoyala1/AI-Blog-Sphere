import express from 'express';
import connectDB, { getDbStatus, isDbConnected } from '../config/db.js';
import { isGeminiConfigured } from '../utils/geminiClient.js';
import { isImageKitConfigured } from '../utils/imagekit.js';

const router = express.Router();

// @desc    Health check endpoint
// @route   GET /api/health
// @access  Public
router.get('/', async (_req, res) => {
  if (!isDbConnected()) {
    await connectDB();
  }

  res.status(200).json({
    success: true,
    message: 'BlogSphere AI API is running',
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    services: {
      gemini: isGeminiConfigured(),
      imagekit: isImageKitConfigured(),
    },
  });
});

export default router;
