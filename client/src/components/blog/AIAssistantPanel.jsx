import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiCpu,
  FiType,
  FiFileText,
  FiTag,
  FiTrendingUp,
  FiAlertCircle,
  FiCheck,
} from 'react-icons/fi';
import { aiApi } from '@/api/ai';
import Spinner from '@/components/common/Spinner';

const AIAssistantPanel = ({
  title,
  content,
  onSelectTitle,
  onApplyContent,
  onApplyTags,
  onApplySeo,
}) => {
  const [aiInfo, setAiInfo] = useState({ checked: false, configured: false, model: '' });
  const [activeTab, setActiveTab] = useState('titles'); // titles | draft | tags | seo
  const [loading, setLoading] = useState(false);

  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('informative');
  const [length, setLength] = useState('medium');
  const [keywordsInput, setKeywordsInput] = useState('');

  const [suggestedTitles, setSuggestedTitles] = useState([]);
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [seoResult, setSeoResult] = useState(null);

  useEffect(() => {
    let active = true;
    aiApi
      .status()
      .then((res) => {
        if (active) setAiInfo({ checked: true, configured: res.configured, model: res.model });
      })
      .catch(() => {
        if (active) setAiInfo({ checked: true, configured: false, model: '' });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGenerateTitles = async () => {
    const query = (topic || title).trim();
    if (query.length < 3) {
      toast.error('Enter a topic (at least 3 characters)');
      return;
    }
    setLoading(true);
    try {
      const data = await aiApi.generateTitles({ topic: query, tone });
      setSuggestedTitles(data.titles || []);
      toast.success('Generated title ideas');
    } catch (err) {
      toast.error(err.userMessage || 'AI title generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!title || title.trim().length < 4) {
      toast.error('Enter a post title (at least 4 characters) first');
      return;
    }
    const keywords = keywordsInput
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    setLoading(true);
    try {
      const data = await aiApi.generateContent({ title: title.trim(), keywords, tone, length });
      onApplyContent(data.content);
      toast.success('AI draft inserted into editor');
    } catch (err) {
      toast.error(err.userMessage || 'AI draft generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestTags = async () => {
    if (!content || content.trim().length < 30) {
      toast.error('Write at least 30 characters of content first');
      return;
    }
    setLoading(true);
    try {
      const data = await aiApi.suggestTags({ title, content });
      setSuggestedTags(data.tags || []);
      toast.success('Tags suggested');
    } catch (err) {
      toast.error(err.userMessage || 'Tag suggestion failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSeoAnalyze = async () => {
    if (!title?.trim() || !content || content.trim().length < 30) {
      toast.error('Provide a title and at least 30 characters of content');
      return;
    }
    setLoading(true);
    try {
      const data = await aiApi.seoAnalyze({ title: title.trim(), content });
      setSeoResult(data.seo);
      toast.success('SEO analysis ready');
    } catch (err) {
      toast.error(err.userMessage || 'SEO analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'titles', label: 'Titles', icon: FiType },
    { id: 'draft', label: 'Draft', icon: FiFileText },
    { id: 'tags', label: 'Tags', icon: FiTag },
    { id: 'seo', label: 'SEO', icon: FiTrendingUp },
  ];

  return (
    <aside className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-primary-600/10 via-violet-500/10 to-transparent px-4 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FiCpu className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Gemini AI Assistant</h2>
            {aiInfo.model && (
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {aiInfo.model}
              </p>
            )}
          </div>
        </div>
        <span
          className={`badge text-[11px] ${
            aiInfo.configured
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {!aiInfo.checked ? 'Checking' : aiInfo.configured ? 'Ready' : 'No API Key'}
        </span>
      </div>

      {aiInfo.checked && !aiInfo.configured && (
        <div className="m-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Add <code className="font-mono">GEMINI_API_KEY</code> to{' '}
            <code className="font-mono">server/.env</code> to enable Gemini AI tools.
          </span>
        </div>
      )}

      <div className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
              activeTab === id
                ? 'border-b-2 border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4 p-4">
        {activeTab === 'titles' && (
          <>
            <div>
              <label className="label text-xs">Topic or rough idea</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={title || 'e.g. Building REST APIs with Express'}
                className="input"
              />
            </div>
            <div>
              <label className="label text-xs">Tone</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)} className="input">
                <option value="informative">Informative</option>
                <option value="engaging">Engaging</option>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="technical">Technical</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleGenerateTitles}
              disabled={loading || !aiInfo.configured}
              className="btn-primary w-full"
            >
              {loading ? <Spinner size="sm" className="text-white" /> : <FiType className="h-4 w-4" />}
              {loading ? 'Generating...' : 'Suggest 5 Titles'}
            </button>

            {suggestedTitles.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Click a title to apply:
                </p>
                {suggestedTitles.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onSelectTitle(item);
                      toast.success('Title applied');
                    }}
                    className="w-full rounded-lg border border-slate-200 p-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-primary-400 hover:bg-primary-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-primary-700 dark:hover:bg-primary-950/40"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'draft' && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generates a full Markdown draft based on your current post title.
            </p>
            <div>
              <label className="label text-xs">Target keywords (comma separated)</label>
              <input
                type="text"
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                placeholder="react, hooks, performance"
                className="input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label text-xs">Tone</label>
                <select value={tone} onChange={(e) => setTone(e.target.value)} className="input">
                  <option value="informative">Informative</option>
                  <option value="technical">Technical</option>
                  <option value="engaging">Engaging</option>
                  <option value="professional">Professional</option>
                </select>
              </div>
              <div>
                <label className="label text-xs">Length</label>
                <select value={length} onChange={(e) => setLength(e.target.value)} className="input">
                  <option value="short">Short (~500w)</option>
                  <option value="medium">Medium (~800w)</option>
                  <option value="long">Long (~1200w)</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGenerateDraft}
              disabled={loading || !aiInfo.configured}
              className="btn-primary w-full"
            >
              {loading ? (
                <Spinner size="sm" className="text-white" />
              ) : (
                <FiFileText className="h-4 w-4" />
              )}
              {loading ? 'Writing draft...' : 'Generate Markdown Draft'}
            </button>
          </>
        )}

        {activeTab === 'tags' && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Analyzes your post content and suggests relevant lowercase tags.
            </p>
            <button
              type="button"
              onClick={handleSuggestTags}
              disabled={loading || !aiInfo.configured}
              className="btn-primary w-full"
            >
              {loading ? <Spinner size="sm" className="text-white" /> : <FiTag className="h-4 w-4" />}
              {loading ? 'Analyzing...' : 'Suggest Tags'}
            </button>
            {suggestedTags.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {suggestedTags.map((tag) => (
                    <span
                      key={tag}
                      className="badge bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplyTags(suggestedTags);
                    toast.success('Tags applied');
                  }}
                  className="btn-secondary w-full py-1.5 text-xs"
                >
                  <FiCheck className="h-3.5 w-3.5" /> Apply Suggested Tags
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'seo' && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generates SEO meta title, description, excerpt, keywords, and improvement tips.
            </p>
            <button
              type="button"
              onClick={handleSeoAnalyze}
              disabled={loading || !aiInfo.configured}
              className="btn-primary w-full"
            >
              {loading ? (
                <Spinner size="sm" className="text-white" />
              ) : (
                <FiTrendingUp className="h-4 w-4" />
              )}
              {loading ? 'Analyzing SEO...' : 'Run SEO Analysis'}
            </button>

            {seoResult && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/40">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Meta Title:
                  </span>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-400">{seoResult.metaTitle}</p>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Meta Description:
                  </span>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                    {seoResult.metaDescription}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Tips:</span>
                  <ul className="mt-1 list-inside list-disc space-y-1 text-slate-600 dark:text-slate-400">
                    {seoResult.tips?.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplySeo(seoResult);
                    toast.success('SEO metadata & excerpt applied');
                  }}
                  className="btn-secondary w-full py-1.5 text-xs"
                >
                  <FiCheck className="h-3.5 w-3.5" /> Apply SEO Metadata
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};

export default AIAssistantPanel;
