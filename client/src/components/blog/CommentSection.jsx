import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMessageSquare, FiSend, FiEdit2, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import { commentsApi } from '@/api/comments';
import { useAuth } from '@/context/AuthContext';
import Avatar from '@/components/common/Avatar';
import RoleBadge from '@/components/common/RoleBadge';
import Spinner from '@/components/common/Spinner';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatRelative } from '@/utils/format';

const CommentSection = ({ postId, postAuthorId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await commentsApi.list(postId);
      setComments(data.comments || []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || content.trim().length < 2) {
      toast.error('Comment must be at least 2 characters');
      return;
    }

    setSubmitting(true);
    try {
      const data = await commentsApi.create(postId, content.trim());
      setComments((prev) => [data.comment, ...prev]);
      setContent('');
      toast.success('Comment posted');
    } catch (err) {
      toast.error(err.userMessage || 'Could not post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (commentId) => {
    if (!editText.trim() || editText.trim().length < 2) {
      toast.error('Comment must be at least 2 characters');
      return;
    }
    setSavingEdit(true);
    try {
      const data = await commentsApi.update(commentId, editText.trim());
      setComments((prev) => prev.map((c) => (c._id === commentId ? data.comment : c)));
      setEditingId(null);
      setEditText('');
      toast.success('Comment updated');
    } catch (err) {
      toast.error(err.userMessage || 'Could not update comment');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await commentsApi.remove(deleteTarget._id);
      setComments((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      toast.success('Comment deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete comment');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800">
      <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
        <FiMessageSquare className="h-5 w-5 text-primary-600 dark:text-primary-400" />
        Comments ({comments.length})
      </h2>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="card mb-8 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Avatar src={user.avatar?.url} name={user.name} size="sm" className="mt-1" />
            <div className="flex-1">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="Share your thoughts on this article..."
                className="input resize-y"
                required
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">{content.length}/2000</span>
                <button type="submit" disabled={submitting} className="btn-primary py-1.5">
                  <FiSend className="h-4 w-4" />
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="card mb-8 flex flex-col items-center justify-between gap-3 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">
              Sign in to join the conversation
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Only logged-in users can post comments on BlogSphere AI.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/login" className="btn-secondary py-1.5">
              Log in
            </Link>
            <Link to="/register" className="btn-primary py-1.5">
              Sign up
            </Link>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner />
        </div>
      ) : comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const isOwner = user && comment.author?._id === user._id;
            const isPostAuthor = user && postAuthorId === user._id;
            const canDelete = isOwner || isPostAuthor || isAdmin;
            const isEditing = editingId === comment._id;

            return (
              <div key={comment._id} className="card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={comment.author?.avatar?.url}
                      name={comment.author?.name || 'User'}
                      size="sm"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {comment.author?.name || 'Deleted User'}
                        </span>
                        {comment.author?.role && comment.author.role !== 'reader' && (
                          <RoleBadge role={comment.author.role} />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatRelative(comment.createdAt)}
                        {comment.isEdited && ' · edited'}
                      </p>
                    </div>
                  </div>

                  {!isEditing && (isOwner || canDelete) && (
                    <div className="flex items-center gap-1">
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(comment._id);
                            setEditText(comment.content);
                          }}
                          className="btn-ghost p-1.5 text-slate-500"
                          aria-label="Edit comment"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(comment)}
                          className="btn-ghost p-1.5 text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                          aria-label="Delete comment"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      className="input"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditText('');
                        }}
                        className="btn-secondary py-1 text-xs"
                      >
                        <FiX className="h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(comment._id)}
                        className="btn-primary py-1 text-xs"
                      >
                        <FiCheck className="h-3.5 w-3.5" />
                        {savingEdit ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {comment.content}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete comment"
        message="Are you sure you want to permanently delete this comment?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};

export default CommentSection;
