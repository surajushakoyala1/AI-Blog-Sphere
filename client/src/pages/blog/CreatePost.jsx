import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowLeft } from 'react-icons/fi';
import { postsApi } from '@/api/posts';
import PostEditorForm from '@/components/blog/PostEditorForm';

const CreatePost = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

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
      const data = await postsApi.create(payload);
      toast.success(data.message || 'Post saved');
      if (data.post.status === 'published') {
        navigate(`/posts/${data.post.slug}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/dashboard" className="btn-ghost -ml-2 mb-1 py-1 text-xs">
            <FiArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Create New Post
          </h1>
        </div>
      </div>

      <PostEditorForm
        saving={saving}
        onSubmit={handleSubmit}
        submitModeLabel="Publish Post"
      />
    </div>
  );
};

export default CreatePost;
