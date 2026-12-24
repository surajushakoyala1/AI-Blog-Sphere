import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import toast from 'react-hot-toast';
import {
  FiArrowLeft,
  FiClock,
  FiEye,
  FiHeart,
  FiEdit2,
  FiTrash2,
  FiCpu,
} from 'react-icons/fi';
import { postsApi } from '@/api/posts';
import { aiApi } from '@/api/ai';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import Avatar from '@/components/common/Avatar';
import RoleBadge from '@/components/common/RoleBadge';
import { PageLoader } from '@/components/common/Spinner';
import Spinner from '@/components/common/Spinner';
import ConfirmModal from '@/components/common/ConfirmModal';
import CommentSection from '@/components/blog/CommentSection';
import { formatDate } from '@/utils/format';

const PostDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { isDark } = useTheme();

  const [post, setPost] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [summary, setSummary] = useState('');
  const [summarizing, setSummarizing] = useState(false);

  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await postsApi.getBySlug(slug);
      setPost(data.post);
      setIsLiked(Boolean(data.isLiked));
      setLikesCount(data.post.likesCount ?? data.post.likes?.length ?? 0);
    } catch (err) {
      setError(err.userMessage || 'Post not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to like posts');
      return;
    }
    try {
      const data = await postsApi.toggleLike(post._id);
      setIsLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update like');
    }
  };

  const handleSummarize = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to use AI summary');
      return;
    }
    setSummarizing(true);
    try {
      const data = await aiApi.summarize({ title: post.title, content: post.content });
      setSummary(data.summary);
      toast.success('AI summary ready');
    } catch (err) {
      toast.error(err.userMessage || 'Could not summarize post');
    } finally {
      setSummarizing(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postsApi.remove(post._id);
      toast.success('Post deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete post');
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading article..." />;

  if (error || !post) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Post not found</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <Link to="/" className="btn-primary mt-6">
          <FiArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
      </div>
    );
  }

  const isOwner = user && post.author?._id === user._id;
  const canManage = isOwner || isAdmin;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="btn-ghost -ml-2 py-1.5">
          <FiArrowLeft className="h-4 w-4" /> Back to posts
        </Link>

        {canManage && (
          <div className="flex items-center gap-2">
            <Link to={`/posts/${post._id}/edit`} className="btn-secondary py-1.5">
              <FiEdit2 className="h-4 w-4" /> Edit
            </Link>
            <button
              type="button"
              onClick={() => setShowDelete(true)}
              className="btn-danger py-1.5"
            >
              <FiTrash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Header */}
      <header className="mb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="badge bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300">
            {post.category || 'General'}
          </span>
          {post.status === 'draft' && (
            <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              Draft (only visible to you &amp; admins)
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <FiClock className="h-3.5 w-3.5" /> {post.readingTime || 1} min read
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <FiEye className="h-3.5 w-3.5" /> {post.views || 0} views
          </span>
        </div>

        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            {post.excerpt}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Avatar src={post.author?.avatar?.url} name={post.author?.name || 'Author'} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {post.author?.name}
                </p>
                {post.author?.role && <RoleBadge role={post.author.role} />}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Published {formatDate(post.publishedAt || post.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {post.status === 'published' && (
              <button
                type="button"
                onClick={handleToggleLike}
                className={isLiked ? 'btn-primary py-1.5' : 'btn-secondary py-1.5'}
              >
                <FiHeart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                {likesCount}
              </button>
            )}
            <button
              type="button"
              onClick={handleSummarize}
              disabled={summarizing}
              className="btn-secondary py-1.5"
            >
              {summarizing ? <Spinner size="sm" /> : <FiCpu className="h-4 w-4" />}
              AI Summary
            </button>
          </div>
        </div>
      </header>

      {/* AI Summary Panel */}
      {summary && (
        <section className="mb-8 rounded-2xl border border-primary-200 bg-primary-50/60 p-5 dark:border-primary-900/60 dark:bg-primary-950/30">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary-900 dark:text-primary-200">
            <FiCpu className="h-4 w-4" /> AI-Generated Summary
          </h2>
          <div data-color-mode={isDark ? 'dark' : 'light'}>
            <MDEditor.Markdown source={summary} />
          </div>
        </section>
      )}

      {/* Featured Image */}
      {post.featuredImage?.url && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <img
            src={post.featuredImage.url}
            alt={post.title}
            className="max-h-[500px] w-full object-cover"
          />
        </div>
      )}

      {/* Markdown Body */}
      <div className="prose-container" data-color-mode={isDark ? 'dark' : 'light'}>
        <MDEditor.Markdown source={post.content} />
      </div>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Comments */}
      {post.status === 'published' && (
        <CommentSection postId={post._id} postAuthorId={post.author?._id} />
      )}

      <ConfirmModal
        open={showDelete}
        title="Delete post"
        message={`Permanently delete "${post.title}" and all its comments?`}
        confirmLabel="Delete Post"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </article>
  );
};

export default PostDetail;
