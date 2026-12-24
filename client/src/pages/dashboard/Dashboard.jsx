import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiPlus,
  FiFileText,
  FiCheckCircle,
  FiEdit3,
  FiEye,
  FiHeart,
  FiMessageSquare,
  FiTrash2,
  FiExternalLink,
} from 'react-icons/fi';
import { postsApi } from '@/api/posts';
import { PageLoader } from '@/components/common/Spinner';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate } from '@/utils/format';

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    drafts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  });
  const [filter, setFilter] = useState('all'); // all | published | draft
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await postsApi.mine();
      setPosts(data.posts || []);
      setStats(data.stats || {});
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await postsApi.remove(deleteTarget._id);
      toast.success('Post deleted');
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete post');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    try {
      await postsApi.update(post._id, { status: nextStatus });
      toast.success(nextStatus === 'published' ? 'Post published' : 'Moved to drafts');
      await loadDashboard();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update status');
    }
  };

  const filteredPosts = posts.filter((p) => (filter === 'all' ? true : p.status === filter));

  if (loading) return <PageLoader label="Loading your dashboard..." />;

  const statCards = [
    { label: 'Total Posts', value: stats.total || 0, icon: FiFileText, color: 'text-primary-600 dark:text-primary-400' },
    { label: 'Published', value: stats.published || 0, icon: FiCheckCircle, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Drafts', value: stats.drafts || 0, icon: FiEdit3, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Views', value: stats.totalViews || 0, icon: FiEye, color: 'text-sky-600 dark:text-sky-400' },
    { label: 'Likes', value: stats.totalLikes || 0, icon: FiHeart, color: 'text-rose-600 dark:text-rose-400' },
    { label: 'Comments', value: stats.totalComments || 0, icon: FiMessageSquare, color: 'text-violet-600 dark:text-violet-400' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Author Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your drafts, published articles, and engagement stats.
          </p>
        </div>

        <Link to="/posts/new" className="btn-primary">
          <FiPlus className="h-4 w-4" /> New Post
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <Icon className={`h-5 w-5 ${color}`} />
            <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Posts Table */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Your Posts</h2>
          <div className="flex gap-1.5">
            {['all', 'published', 'draft'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`btn py-1 px-3 text-xs capitalize ${
                  filter === key ? 'bg-primary-600 text-white' : 'btn-secondary'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {posts.length === 0
                ? 'You have not written any posts yet.'
                : `No ${filter} posts found.`}
            </p>
            {posts.length === 0 && (
              <Link to="/posts/new" className="btn-primary mt-4">
                <FiPlus className="h-4 w-4" /> Write your first post
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Title</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Views</th>
                  <th className="px-5 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/posts/${post.slug}`}
                        className="font-semibold text-slate-900 hover:text-primary-600 dark:text-white dark:hover:text-primary-400"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{post.category}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(post)}
                        title="Click to toggle status"
                        className={`badge capitalize cursor-pointer ${
                          post.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {post.status}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {post.views || 0}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(post.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/posts/${post.slug}`}
                          className="btn-ghost p-2"
                          title="View post"
                        >
                          <FiExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/posts/${post._id}/edit`}
                          className="btn-ghost p-2"
                          title="Edit post"
                        >
                          <FiEdit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                          title="Delete post"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete post"
        message={`Permanently delete "${deleteTarget?.title}" and its comments?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Dashboard;
