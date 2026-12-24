import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { generateUniqueSlug } from '../utils/slugifyHelper.js';
import { safeDeleteImageKitFile } from '../utils/imagekit.js';

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    List posts with search, filters, sorting, and pagination
// @route   GET /api/posts
// @access  Public (drafts hidden unless owner/admin)
export const getPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const skip = (page - 1) * limit;

  const { search, category, tag, status, author, sort } = req.query;
  const filter = {};

  // Non-admins can only view published posts in public feed
  if (req.user?.role === 'admin' && (status === 'draft' || status === 'published')) {
    filter.status = status;
  } else if (req.user?.role === 'admin' && status === 'all') {
    // admin viewing all
  } else {
    filter.status = 'published';
  }

  if (category && category !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
  }

  if (tag && tag !== 'all') {
    filter.tags = tag.trim().toLowerCase();
  }

  if (author && mongoose.isValidObjectId(author)) {
    filter.author = author;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { content: regex }, { tags: regex }];
  }

  let sortOption = { publishedAt: -1, createdAt: -1 };
  if (sort === 'oldest') sortOption = { publishedAt: 1, createdAt: 1 };
  if (sort === 'views') sortOption = { views: -1, publishedAt: -1 };
  if (sort === 'title') sortOption = { title: 1 };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('author', 'name avatar bio role')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    posts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

// @desc    Get distinct categories and top tags from published posts
// @route   GET /api/posts/meta
// @access  Public
export const getPostsMeta = asyncHandler(async (_req, res) => {
  const [categories, tags] = await Promise.all([
    Post.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Post.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 20 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    categories,
    tags,
  });
});

// @desc    Get current user's posts and dashboard stats
// @route   GET /api/posts/mine
// @access  Private (Author / Admin)
export const getMyPosts = asyncHandler(async (req, res) => {
  const filter = { author: req.user._id };
  const posts = await Post.find(filter)
    .populate('author', 'name avatar role')
    .sort({ updatedAt: -1 });

  const stats = posts.reduce(
    (acc, post) => {
      acc.total += 1;
      if (post.status === 'published') acc.published += 1;
      else acc.drafts += 1;
      acc.totalViews += post.views || 0;
      acc.totalLikes += post.likes?.length || 0;
      return acc;
    },
    { total: 0, published: 0, drafts: 0, totalViews: 0, totalLikes: 0 }
  );

  const commentCount = await Comment.countDocuments({
    post: { $in: posts.map((p) => p._id) },
  });

  res.status(200).json({
    success: true,
    posts,
    stats: { ...stats, totalComments: commentCount },
  });
});

// @desc    Get single post by ID (for editing)
// @route   GET /api/posts/id/:id
// @access  Private (Owner / Admin)
export const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'name avatar bio role');
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isOwner = post.author._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have permission to edit this post');
  }

  res.status(200).json({
    success: true,
    post,
  });
});

// @desc    Get single post by slug
// @route   GET /api/posts/:slug
// @access  Public (drafts visible only to owner or admin)
export const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug.toLowerCase() }).populate(
    'author',
    'name avatar bio role'
  );

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isOwner = req.user && post.author._id.toString() === req.user._id.toString();
  const isAdmin = req.user?.role === 'admin';

  if (post.status === 'draft' && !isOwner && !isAdmin) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.status === 'published' && req.query.preview !== 'true') {
    await Post.updateOne({ _id: post._id }, { $inc: { views: 1 } });
    post.views += 1;
  }

  const commentsCount = await Comment.countDocuments({ post: post._id });

  res.status(200).json({
    success: true,
    post,
    commentsCount,
    isLiked: Boolean(
      req.user && post.likes.some((id) => id.toString() === req.user._id.toString())
    ),
  });
});

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private (Author / Admin)
export const createPost = asyncHandler(async (req, res) => {
  const { title, excerpt, content, featuredImage, category, tags, status, seo } = req.body;

  const slug = await generateUniqueSlug(title);

  const post = await Post.create({
    title,
    slug,
    excerpt: excerpt || '',
    content,
    featuredImage: featuredImage?.url
      ? { url: featuredImage.url, fileId: featuredImage.fileId || '' }
      : { url: '', fileId: '' },
    author: req.user._id,
    category: category || 'General',
    tags: Array.isArray(tags) ? tags : [],
    status: status === 'published' ? 'published' : 'draft',
    seo: {
      metaTitle: seo?.metaTitle || '',
      metaDescription: seo?.metaDescription || '',
      keywords: Array.isArray(seo?.keywords) ? seo.keywords : [],
    },
  });

  await post.populate('author', 'name avatar bio role');

  res.status(201).json({
    success: true,
    message: post.status === 'published' ? 'Post published successfully' : 'Draft saved',
    post,
  });
});

// @desc    Update a blog post
// @route   PUT /api/posts/:id
// @access  Private (Owner / Admin)
export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have permission to update this post');
  }

  const { title, excerpt, content, featuredImage, category, tags, status, seo } = req.body;

  if (typeof title === 'string' && title.trim() && title.trim() !== post.title) {
    post.title = title.trim();
    post.slug = await generateUniqueSlug(post.title, post._id);
  }
  if (typeof excerpt === 'string') post.excerpt = excerpt.trim();
  if (typeof content === 'string') post.content = content;
  if (typeof category === 'string' && category.trim()) post.category = category.trim();
  if (Array.isArray(tags)) post.tags = tags;
  if (status === 'draft' || status === 'published') post.status = status;

  if (featuredImage && typeof featuredImage === 'object') {
    const oldFileId = post.featuredImage?.fileId;
    const nextUrl = typeof featuredImage.url === 'string' ? featuredImage.url.trim() : '';
    const nextFileId = typeof featuredImage.fileId === 'string' ? featuredImage.fileId.trim() : '';
    post.featuredImage = { url: nextUrl, fileId: nextFileId };
    if (oldFileId && oldFileId !== nextFileId) {
      await safeDeleteImageKitFile(oldFileId);
    }
  }

  if (seo && typeof seo === 'object') {
    post.seo = {
      metaTitle: typeof seo.metaTitle === 'string' ? seo.metaTitle.trim() : post.seo.metaTitle,
      metaDescription:
        typeof seo.metaDescription === 'string'
          ? seo.metaDescription.trim()
          : post.seo.metaDescription,
      keywords: Array.isArray(seo.keywords) ? seo.keywords : post.seo.keywords,
    };
  }

  await post.save();
  await post.populate('author', 'name avatar bio role');

  res.status(200).json({
    success: true,
    message: 'Post updated successfully',
    post,
  });
});

// @desc    Delete a blog post and its comments
// @route   DELETE /api/posts/:id
// @access  Private (Owner / Admin)
export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have permission to delete this post');
  }

  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    safeDeleteImageKitFile(post.featuredImage?.fileId),
    post.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
  });
});

// @desc    Toggle like on a published post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post || post.status !== 'published') {
    res.status(404);
    throw new Error('Published post not found');
  }

  const userIdStr = req.user._id.toString();
  const alreadyLiked = post.likes.some((id) => id.toString() === userIdStr);

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== userIdStr);
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();

  res.status(200).json({
    success: true,
    liked: !alreadyLiked,
    likesCount: post.likes.length,
  });
});
