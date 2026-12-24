import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiUsers,
  FiFileText,
  FiMessageSquare,
  FiEye,
  FiTrash2,
  FiSlash,
  FiCheckCircle,
  FiExternalLink,
} from 'react-icons/fi';
import { adminApi } from '@/api/services';
import { postsApi } from '@/api/posts';
import { commentsApi } from '@/api/comments';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/common/Spinner';
import Avatar from '@/components/common/Avatar';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate } from '@/utils/format';

const AdminDashboard = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // users | posts | comments
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [confirmAction, setConfirmAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, postsRes, commentsRes] = await Promise.all([
        adminApi.stats(),
        adminApi.users(),
        adminApi.posts(),
        adminApi.comments(),
      ]);
      setStats(statsRes.stats);
      setUsers(usersRes.users || []);
      setPosts(postsRes.posts || []);
      setComments(commentsRes.comments || []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRoleChange = async (userId, nextRole) => {
    try {
      const data = await adminApi.updateRole(userId, nextRole);
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update role');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const data = await adminApi.toggleUserStatus(userId);
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update user status');
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    try {
      if (confirmAction.type === 'user') {
        await adminApi.deleteUser(confirmAction.id);
        toast.success('User deleted');
      } else if (confirmAction.type === 'post') {
        await postsApi.remove(confirmAction.id);
        toast.success('Post deleted');
      } else if (confirmAction.type === 'comment') {
        await commentsApi.remove(confirmAction.id);
        toast.success('Comment deleted');
      }
      setConfirmAction(null);
      await loadAll();
    } catch (err) {
      toast.error(err.userMessage || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <PageLoader label="Loading Admin Console..." />;

  const statItems = [
    { label: 'Users', value: stats?.totalUsers || 0, icon: FiUsers, color: 'text-primary-600 dark:text-primary-400' },
    { label: 'Posts', value: `${stats?.publishedPosts || 0} / ${stats?.totalPosts || 0}`, icon: FiFileText, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Comments', value: stats?.totalComments || 0, icon: FiMessageSquare, color: 'text-violet-600 dark:text-violet-400' },
    { label: 'Total Views', value: stats?.totalViews || 0, icon: FiEye, color: 'text-sky-600 dark:text-sky-400' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Admin Console
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage users, roles, posts, and comments across BlogSphere AI.
        </p>
      </div>

      {/* Overview Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statItems.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <Icon className={`h-5 w-5 ${color}`} />
            <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex gap-1 border-b border-slate-200 px-4 pt-2 dark:border-slate-800">
          {[
            { id: 'users', label: `Users (${users.length})` },
            { id: 'posts', label: `Posts (${posts.length})` },
            { id: 'comments', label: `Comments (${comments.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Users Table */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.avatar?.url} name={u.name} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {u.name} {isSelf && <span className="text-xs text-primary-500">(you)</span>}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="input w-32 py-1 text-xs"
                        >
                          <option value="reader">Reader</option>
                          <option value="author">Author</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`badge ${
                            u.isActive
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleUserStatus(u._id)}
                            className="btn-ghost p-2"
                            title={u.isActive ? 'Suspend user' : 'Reactivate user'}
                          >
                            {u.isActive ? (
                              <FiSlash className="h-4 w-4 text-amber-600" />
                            ) : (
                              <FiCheckCircle className="h-4 w-4 text-emerald-600" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() =>
                              setConfirmAction({
                                type: 'user',
                                id: u._id,
                                title: 'Delete user',
                                message: `Delete ${u.name} and all their posts and comments permanently?`,
                              })
                            }
                            className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:text-red-400"
                            title="Delete user"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Posts Table */}
        {activeTab === 'posts' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Post</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Views</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {posts.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/posts/${p.slug}`}
                        className="font-semibold text-slate-900 hover:text-primary-600 dark:text-white"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-500">{p.category}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {p.author?.name || 'Unknown'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`badge capitalize ${
                          p.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {p.views || 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Link to={`/posts/${p.slug}`} className="btn-ghost p-2" title="View">
                          <FiExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'post',
                              id: p._id,
                              title: 'Delete post',
                              message: `Permanently delete "${p.title}"?`,
                            })
                          }
                          className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:text-red-400"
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

        {/* Comments Table */}
        {activeTab === 'comments' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Comment</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Post</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {comments.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="max-w-xs truncate px-5 py-3.5 text-slate-700 dark:text-slate-300">
                      {c.content}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {c.author?.name || 'Deleted'}
                    </td>
                    <td className="px-5 py-3.5">
                      {c.post ? (
                        <Link
                          to={`/posts/${c.post.slug}`}
                          className="text-primary-600 hover:underline dark:text-primary-400"
                        >
                          {c.post.title}
                        </Link>
                      ) : (
                        <span className="text-slate-400">Removed</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'comment',
                            id: c._id,
                            title: 'Delete comment',
                            message: 'Permanently delete this comment?',
                          })
                        }
                        className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:text-red-400"
                        title="Delete comment"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel="Delete"
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};

export default AdminDashboard;
