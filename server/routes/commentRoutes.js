import express from 'express';
import { body, param } from 'express-validator';
import { updateComment, deleteComment } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDB } from '../middleware/dbMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(requireDB, protect);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid comment ID'),
    body('content')
      .trim()
      .isLength({ min: 2, max: 2000 })
      .withMessage('Comment must be between 2 and 2000 characters'),
  ],
  validate,
  updateComment
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid comment ID')],
  validate,
  deleteComment
);

export default router;
