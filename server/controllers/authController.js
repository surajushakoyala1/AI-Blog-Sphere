import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { signAndSendToken, clearTokenCookie } from '../utils/generateToken.js';
import { safeDeleteImageKitFile } from '../utils/imagekit.js';

// Public registration only permits reader or author — never admin
const ALLOWED_SIGNUP_ROLES = ['reader', 'author'];

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const assignedRole = ALLOWED_SIGNUP_ROLES.includes(role) ? role : 'reader';

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: assignedRole,
  });

  signAndSendToken(res, user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    user: user.toJSON(),
  });
});

// @desc    Login user and set httpOnly JWT cookie
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been suspended. Contact an administrator.');
  }

  signAndSendToken(res, user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    user: user.toJSON(),
  });
});

// @desc    Logout user and clear httpOnly cookie
// @route   POST /api/auth/logout
// @access  Public
export const logout = asyncHandler(async (_req, res) => {
  clearTokenCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// @desc    Update user profile (name, bio, avatar)
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (typeof name === 'string') user.name = name.trim();
  if (typeof bio === 'string') user.bio = bio.trim();

  if (avatar && typeof avatar === 'object') {
    const previousFileId = user.avatar?.fileId;
    const nextUrl = typeof avatar.url === 'string' ? avatar.url.trim() : '';
    const nextFileId = typeof avatar.fileId === 'string' ? avatar.fileId.trim() : '';
    user.avatar = { url: nextUrl, fileId: nextFileId };
    if (previousFileId && previousFileId !== nextFileId) {
      await safeDeleteImageKitFile(previousFileId);
    }
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: user.toJSON(),
  });
});

// @desc    Change password for current user
// @route   PUT /api/auth/password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  signAndSendToken(res, user._id);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});
