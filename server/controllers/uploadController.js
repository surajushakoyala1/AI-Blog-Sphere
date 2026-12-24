import asyncHandler from 'express-async-handler';
import {
  getImageKitUploadAuth,
  isImageKitConfigured,
  safeDeleteImageKitFile,
} from '../utils/imagekit.js';

// @desc    Check if ImageKit is configured
// @route   GET /api/upload/status
// @access  Private
export const getUploadStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    configured: isImageKitConfigured(),
  });
});

// @desc    Generate client-side ImageKit upload auth params
// @route   GET /api/upload/auth
// @access  Private
export const getUploadAuth = asyncHandler(async (_req, res) => {
  const auth = getImageKitUploadAuth();
  res.status(200).json({
    success: true,
    ...auth,
  });
});

// @desc    Delete an uploaded ImageKit asset
// @route   DELETE /api/upload/:fileId
// @access  Private (Author / Admin)
export const deleteUploadedImage = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  if (!isImageKitConfigured()) {
    res.status(503);
    throw new Error('ImageKit is not configured in server/.env');
  }

  await safeDeleteImageKitFile(fileId);
  res.status(200).json({
    success: true,
    message: 'Image deleted',
  });
});
