import slugify from 'slugify';
import Post from '../models/Post.js';

export const generateUniqueSlug = async (title, excludeId = null) => {
  const base =
    slugify(String(title || ''), { lower: true, strict: true, trim: true }) || 'untitled-post';

  let candidate = base;
  let counter = 1;

  while (true) {
    const query = excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate };
    const exists = await Post.exists(query);
    if (!exists) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
};
