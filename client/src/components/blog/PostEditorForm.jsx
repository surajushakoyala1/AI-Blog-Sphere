import { useState } from 'react';
import MDEditor from '@uiw/react-md-editor';
import { FiSave, FiSend } from 'react-icons/fi';
import { useTheme } from '@/context/ThemeContext';
import ImageUploader from './ImageUploader';
import AIAssistantPanel from './AIAssistantPanel';

const DEFAULT_CATEGORIES = [
  'Technology',
  'AI & ML',
  'Web Development',
  'Design',
  'Productivity',
  'Career',
  'Tutorial',
  'General',
];

const PostEditorForm = ({ initialValues, saving, onSubmit, submitModeLabel = 'Save Post' }) => {
  const { isDark } = useTheme();
  const [title, setTitle] = useState(initialValues?.title || '');
  const [excerpt, setExcerpt] = useState(initialValues?.excerpt || '');
  const [content, setContent] = useState(initialValues?.content || '');
  const [category, setCategory] = useState(initialValues?.category || 'Technology');
  const [tagsText, setTagsText] = useState((initialValues?.tags || []).join(', '));
  const [featuredImage, setFeaturedImage] = useState(
    initialValues?.featuredImage || { url: '', fileId: '' }
  );
  const [metaTitle, setMetaTitle] = useState(initialValues?.seo?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(
    initialValues?.seo?.metaDescription || ''
  );
  const [keywordsText, setKeywordsText] = useState(
    (initialValues?.seo?.keywords || []).join(', ')
  );

  const buildPayload = (statusOverride) => ({
    title: title.trim(),
    excerpt: excerpt.trim(),
    content,
    category: category.trim() || 'General',
    tags: tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    featuredImage,
    status: statusOverride,
    seo: {
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      keywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    },
  });

  const handleSave = (statusOverride) => {
    onSubmit(buildPayload(statusOverride));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Editor Column */}
      <div className="space-y-6 lg:col-span-2">
        <div className="card space-y-5 p-5 sm:p-6">
          <div>
            <label htmlFor="post-title" className="label">
              Post Title *
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Write a clear, engaging headline..."
              className="input text-base font-semibold"
              maxLength={160}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="post-category" className="label">
                Category
              </label>
              <select
                id="post-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="post-tags" className="label">
                Tags (comma separated)
              </label>
              <input
                id="post-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="react, nodejs, ai"
                className="input"
              />
            </div>
          </div>

          <ImageUploader
            label="Featured Image"
            value={featuredImage}
            onChange={setFeaturedImage}
            folder="/blogsphere/posts"
          />

          <div data-color-mode={isDark ? 'dark' : 'light'}>
            <label className="label">Content (Markdown) *</label>
            <MDEditor
              value={content}
              onChange={(val) => setContent(val || '')}
              height={460}
              preview="live"
            />
          </div>

          <div>
            <label htmlFor="post-excerpt" className="label">
              Excerpt (optional — auto-generated if blank)
            </label>
            <textarea
              id="post-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
              maxLength={400}
              placeholder="Short summary shown on the blog feed..."
              className="input"
            />
          </div>
        </div>

        {/* SEO Metadata Card */}
        <div className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">SEO Metadata</h2>
          <div>
            <label htmlFor="seo-title" className="label">
              Meta Title
            </label>
            <input
              id="seo-title"
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              maxLength={160}
              placeholder="Optimized title for search engines"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="seo-desc" className="label">
              Meta Description
            </label>
            <textarea
              id="seo-desc"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              rows={2}
              maxLength={320}
              placeholder="140-158 character description for search results"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="seo-keywords" className="label">
              SEO Keywords (comma separated)
            </label>
            <input
              id="seo-keywords"
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="blogging, markdown, gemini ai"
              className="input"
            />
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="btn-secondary"
          >
            <FiSave className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="btn-primary"
          >
            <FiSend className="h-4 w-4" />
            {saving ? 'Publishing...' : submitModeLabel}
          </button>
        </div>
      </div>

      {/* AI Assistant Sidebar */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <AIAssistantPanel
          title={title}
          content={content}
          onSelectTitle={(nextTitle) => setTitle(nextTitle)}
          onApplyContent={(nextContent) => setContent(nextContent)}
          onApplyTags={(tags) => {
            const existing = tagsText
              .split(',')
              .map((t) => t.trim().toLowerCase())
              .filter(Boolean);
            setTagsText([...new Set([...existing, ...tags])].join(', '));
          }}
          onApplySeo={(seo) => {
            if (seo.metaTitle) setMetaTitle(seo.metaTitle);
            if (seo.metaDescription) setMetaDescription(seo.metaDescription);
            if (seo.excerpt) setExcerpt(seo.excerpt);
            if (Array.isArray(seo.keywords)) setKeywordsText(seo.keywords.join(', '));
          }}
        />
      </div>
    </div>
  );
};

export default PostEditorForm;
