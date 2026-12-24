import { Link } from 'react-router-dom';
import { FiClock, FiEye, FiHeart, FiFeather } from 'react-icons/fi';
import Avatar from '@/components/common/Avatar';
import { formatDate } from '@/utils/format';

const PostCard = ({ post }) => {
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:hover:border-primary-800">
      <Link to={`/posts/${post.slug}`} className="block aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
        {post.featuredImage?.url ? (
          <img
            src={post.featuredImage.url}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-500/10 via-primary-500/5 to-violet-500/10">
            <FiFeather className="h-10 w-10 text-primary-500/50" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className="badge bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300">
            {post.category || 'General'}
          </span>
          {post.status === 'draft' && (
            <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              Draft
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <FiClock className="h-3.5 w-3.5" />
            {post.readingTime || 1} min read
          </span>
        </div>

        <Link to={`/posts/${post.slug}`} className="group/title">
          <h2 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover/title:text-primary-600 dark:text-white dark:group-hover/title:text-primary-400">
            {post.title}
          </h2>
        </Link>

        <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-400">
          {post.excerpt}
        </p>

        {post.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar src={post.author?.avatar?.url} name={post.author?.name || 'Author'} size="xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                {post.author?.name || 'Unknown'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {formatDate(post.publishedAt || post.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1" title="Views">
              <FiEye className="h-3.5 w-3.5" />
              {post.views || 0}
            </span>
            <span className="inline-flex items-center gap-1" title="Likes">
              <FiHeart className="h-3.5 w-3.5" />
              {post.likesCount ?? post.likes?.length ?? 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
