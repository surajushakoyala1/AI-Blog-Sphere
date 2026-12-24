import express from 'express';
import { body, param } from 'express-validator';
import {
  getPosts,
  getPostsMeta,
  getMyPosts,
  getPostById,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
} from '../controllers/postController.js';
import { getPostComments, createComment } from '../controllers/commentController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { requireDB } from '../middleware/dbMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(requireDB);

// Public listing & metadata
router.get('/', optionalAuth, getPosts);
router.get('/meta', getPostsMeta);

// Current author's posts & stats
router.get('/mine', protect, authorize('author', 'admin'), getMyPosts);

// Get post by ID for editor
router.get(
  '/id/:id',
  protect,
  authorize('author', 'admin'),
  [param('id').isMongoId().withMessage('Invalid post ID')],
  validate,
  getPostById
);

// Comments nested under post
router.get(
  '/:postId/comments',
  [param('postId').isMongoId().withMessage('Invalid post ID')],
  validate,
  getPostComments
);
router.post(
  '/:postId/comments',
  protect,
  [
    param('postId').isMongoId().withMessage('Invalid post ID'),
    body('content')
      .trim()
      .isLength({ min: 2, max: 2000 })
      .withMessage('Comment must be between 2 and 2000 characters'),
  ],
  validate,
  createComment
);

// Likes
router.post(
  '/:id/like',
  protect,
  [param('id').isMongoId().withMessage('Invalid post ID')],
  validate,
  toggleLike
);

// Create / Update / Delete posts (Author / Admin)
router.post(
  '/',
  protect,
  authorize('author', 'admin'),
  [
    body('title')
      .trim()
      .isLength({ min: 4, max: 160 })
      .withMessage('Title must be between 4 and 160 characters'),
    body('content')
      .trim()
      .isLength({ min: 20 })
      .withMessage('Content must be at least 20 characters'),
    body('excerpt')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Excerpt cannot exceed 400 characters'),
    body('category')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Category cannot exceed 50 characters'),
    body('status')
      .optional()
      .isIn(['draft', 'published'])
      .withMessage('Status must be draft or published'),
  ],
  validate,
  createPost
);

router.put(
  '/:id',
  protect,
  authorize('author', 'admin'),
  [
    param('id').isMongoId().withMessage('Invalid post ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 4, max: 160 })
      .withMessage('Title must be between 4 and 160 characters'),
    body('content')
      .optional()
      .trim()
      .isLength({ min: 20 })
      .withMessage('Content must be at least 20 characters'),
    body('status')
      .optional()
      .isIn(['draft', 'published'])
      .withMessage('Status must be draft or published'),
  ],
  validate,
  updatePost
);

router.delete(
  '/:id',
  protect,
  authorize('author', 'admin'),
  [param('id').isMongoId().withMessage('Invalid post ID')],
  validate,
  deletePost
);

// Public single post by slug (keep last so it does not shadow /meta, /mine, /id/:id)
router.get('/:slug', optionalAuth, getPostBySlug);

export default router;
