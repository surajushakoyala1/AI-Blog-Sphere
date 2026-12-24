import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [400, 'Excerpt cannot exceed 400 characters'],
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      minlength: [20, 'Content must be at least 20 characters'],
    },
    featuredImage: {
      url: { type: String, default: '' },
      fileId: { type: String, default: '' },
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [50, 'Category cannot exceed 50 characters'],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      set: (values) =>
        Array.isArray(values)
          ? [...new Set(values.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(
              0,
              12
            )
          : [],
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    readingTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160, default: '' },
      metaDescription: { type: String, trim: true, maxlength: 320, default: '' },
      keywords: { type: [String], default: [] },
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

postSchema.virtual('likesCount').get(function getLikesCount() {
  return Array.isArray(this.likes) ? this.likes.length : 0;
});

postSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text', category: 'text' });

postSchema.pre('save', function updateDerivedFields(next) {
  if (this.isModified('content')) {
    const words = this.content.trim().split(/\s+/).filter(Boolean).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));

    if (!this.excerpt) {
      const plain = this.content
        .replace(/```[\s\S]*?```/g, '')
        .replace(/[#>*_`~[\]()!-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      this.excerpt = plain.slice(0, 180) + (plain.length > 180 ? '...' : '');
    }
  }

  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  return next();
});

const Post = mongoose.model('Post', postSchema);
export default Post;
