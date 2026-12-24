import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowLeft } from 'react-icons/fi';
import { postsApi } from '@/api/posts';
import PostEditorForm from '@/components/blog/PostEditorForm';
import { PageLoader } from '@/components/common/Spinner';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    postsApi
      .getById(id)
      .then((data) => {
        if (active) setPost(data.post);
      })
      .catch((err) => {
        if (active) setError(err.userMessage || 'Unable to load post for editing');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    if (payload.title.length < 4) {
      toast.error('Title must be at least 4 characters');
      return;
    }
    if (payload.content.trim().length < 20) {
      toast.error('Content must be at least 20 characters');
      return;
    }

    setSaving(true);
    try {
      const data = await postsApi.update(id, payload);
      toast.success(data.message || 'Post updated');
      if (data.post.status === 'published') {
        navigate(`/posts/${data.post.slug}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading post editor..." />;

  if (error || !post) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Cannot edit post</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <Link to="/dashboard" className="btn-primary mt-6">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link to="/dashboard" className="btn-ghost -ml-2 mb-1 py-1 text-xs">
          <FiArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Edit Post
        </h1>
      </div>

      <PostEditorForm
        initialValues={post}
        saving={saving}
        onSubmit={handleSubmit}
        submitModeLabel={post.status === 'published' ? 'Update & Keep Live' : 'Publish Post'}
      />
    </div>
  );
};

export default EditPost;
