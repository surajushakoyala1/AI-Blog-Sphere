import express from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  getAiStatus,
  generateTitles,
  generateContent,
  summarizePost,
  analyzeSEO,
  suggestTags,
} from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { requireDB } from '../middleware/dbMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI rate limit reached (30 requests per 15 min). Please try again shortly.',
  },
});

router.use(requireDB, protect);

router.get('/status', getAiStatus);

router.post(
  '/summarize',
  aiLimiter,
  [
    body('content')
      .trim()
      .isLength({ min: 30 })
      .withMessage('Please provide at least 30 characters of content to summarize'),
  ],
  validate,
  summarizePost
);

router.post(
  '/generate-title',
  aiLimiter,
  authorize('author', 'admin'),
  [
    body('topic')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Topic must be between 3 and 200 characters'),
  ],
  validate,
  generateTitles
);

router.post(
  '/generate-content',
  aiLimiter,
  authorize('author', 'admin'),
  [
    body('title')
      .trim()
      .isLength({ min: 4, max: 180 })
      .withMessage('Title must be between 4 and 180 characters'),
    body('length')
      .optional()
      .isIn(['short', 'medium', 'long'])
      .withMessage('Length must be short, medium, or long'),
  ],
  validate,
  generateContent
);

router.post(
  '/seo-analyze',
  aiLimiter,
  authorize('author', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required for SEO analysis'),
    body('content')
      .trim()
      .isLength({ min: 30 })
      .withMessage('Please provide at least 30 characters of content'),
  ],
  validate,
  analyzeSEO
);

router.post(
  '/suggest-tags',
  aiLimiter,
  authorize('author', 'admin'),
  [
    body('content')
      .trim()
      .isLength({ min: 30 })
      .withMessage('Please provide at least 30 characters of content'),
  ],
  validate,
  suggestTags
);

export default router;
