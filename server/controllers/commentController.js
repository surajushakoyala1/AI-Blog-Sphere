import asyncHandler from 'express-async-handler';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';

// @desc    Get comments for a post
// @route   GET /api/posts/:postId/comments
// @access  Public
export const getPostComments = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId).select('_id status author');
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const comments = await Comment.find({ post: post._id })
    .populate('author', 'name avatar role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    comments,
  });
});

// @desc    Add a comment to a published post (authenticated users only)
// @route   POST /api/posts/:postId/comments
// @access  Private
export const createComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId).select('_id status');
  if (!post || post.status !== 'published') {
    res.status(404);
    throw new Error('Published post not found');
  }

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    content: req.body.content,
  });

  await comment.populate('author', 'name avatar role');

  res.status(201).json({
    success: true,
    message: 'Comment added',
    comment,
  });
});

// @desc    Edit own comment
// @route   PUT /api/comments/:id
// @access  Private (Comment owner)
export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  if (comment.author.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only edit your own comments');
  }

  comment.content = req.body.content;
  comment.isEdited = true;
  await comment.save();
  await comment.populate('author', 'name avatar role');

  res.status(200).json({
    success: true,
    message: 'Comment updated',
    comment,
  });
});

// @desc    Delete comment (owner, post author, or admin)
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const post = await Post.findById(comment.post).select('author');
  const isCommentOwner = comment.author.toString() === req.user._id.toString();
  const isPostAuthor = post && post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isCommentOwner && !isPostAuthor && !isAdmin) {
    res.status(403);
    throw new Error('You do not have permission to delete this comment');
  }

  await comment.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Comment deleted',
  });
});
