import express from 'express';
import { body, param } from 'express-validator';
import {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  deleteUser,
  getAllPostsAdmin,
  getAllCommentsAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { requireDB } from '../middleware/dbMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(requireDB, protect, authorize('admin'));

router.get('/stats', getAdminStats);

router.get('/users', getAllUsers);
router.patch(
  '/users/:id/role',
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('role')
      .isIn(['reader', 'author', 'admin'])
      .withMessage('Role must be reader, author, or admin'),
  ],
  validate,
  updateUserRole
);
router.patch(
  '/users/:id/status',
  [param('id').isMongoId().withMessage('Invalid user ID')],
  validate,
  toggleUserStatus
);
router.delete(
  '/users/:id',
  [param('id').isMongoId().withMessage('Invalid user ID')],
  validate,
  deleteUser
);

router.get('/posts', getAllPostsAdmin);
router.get('/comments', getAllCommentsAdmin);

export default router;
