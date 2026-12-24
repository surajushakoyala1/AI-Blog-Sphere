import express from 'express';
import {
  getUploadStatus,
  getUploadAuth,
  deleteUploadedImage,
} from '../controllers/uploadController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { requireDB } from '../middleware/dbMiddleware.js';

const router = express.Router();

router.use(requireDB, protect);

router.get('/status', getUploadStatus);
router.get('/auth', getUploadAuth);
router.delete('/:fileId', authorize('author', 'admin'), deleteUploadedImage);

export default router;
