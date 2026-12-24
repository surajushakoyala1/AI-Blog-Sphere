import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { safeDeleteImageKitFile } from '../utils/imagekit.js';

// @desc    Admin overview statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getAdminStats = asyncHandler(async (_req, res) => {
  const [totalUsers, totalPosts, publishedPosts, draftPosts, totalComments, viewsAgg] =
    await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      Post.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
    ]);

  const roleCounts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
  const roles = roleCounts.reduce(
    (acc, item) => ({ ...acc, [item._id]: item.count }),
    { reader: 0, author: 0, admin: 0 }
  );

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
      totalViews: viewsAgg[0]?.totalViews || 0,
      roles,
    },
  });
});

// @desc    List all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    users,
  });
});

// @desc    Update a user's role
// @route   PATCH /api/admin/users/:id/role
// @access  Private (Admin)
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const targetUser = await User.findById(req.params.id);

  if (!targetUser) {
    res.status(404);
    throw new Error('User not found');
  }

  if (targetUser._id.toString() === req.user._id.toString() && role !== 'admin') {
    res.status(400);
    throw new Error('You cannot remove your own admin role');
  }

  targetUser.role = role;
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: `Updated ${targetUser.name}'s role to ${role}`,
    user: targetUser.toJSON(),
  });
});

// @desc    Suspend or reactivate a user
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);

  if (!targetUser) {
    res.status(404);
    throw new Error('User not found');
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot suspend your own account');
  }

  targetUser.isActive = !targetUser.isActive;
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: targetUser.isActive ? 'User reactivated' : 'User suspended',
    user: targetUser.toJSON(),
  });
});

// @desc    Delete a user and their posts/comments
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUser = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);

  if (!targetUser) {
    res.status(404);
    throw new Error('User not found');
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot delete your own account');
  }

  const userPosts = await Post.find({ author: targetUser._id }).select('_id featuredImage');
  const postIds = userPosts.map((p) => p._id);

  await Promise.all([
    Comment.deleteMany({ $or: [{ author: targetUser._id }, { post: { $in: postIds } }] }),
    ...userPosts.map((p) => safeDeleteImageKitFile(p.featuredImage?.fileId)),
    safeDeleteImageKitFile(targetUser.avatar?.fileId),
    Post.deleteMany({ author: targetUser._id }),
    targetUser.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'User and associated content deleted',
  });
});

// @desc    List all posts (including drafts) for moderation
// @route   GET /api/admin/posts
// @access  Private (Admin)
export const getAllPostsAdmin = asyncHandler(async (_req, res) => {
  const posts = await Post.find()
    .populate('author', 'name email role')
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    posts,
  });
});

// @desc    List all comments across the platform
// @route   GET /api/admin/comments
// @access  Private (Admin)
export const getAllCommentsAdmin = asyncHandler(async (_req, res) => {
  const comments = await Comment.find()
    .populate('author', 'name email role')
    .populate('post', 'title slug')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    comments,
  });
});
