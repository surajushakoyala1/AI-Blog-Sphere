import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiPlus, FiX, FiAlertCircle, FiBookOpen } from 'react-icons/fi';
import { postsApi } from '@/api/posts';
import { useAuth } from '@/context/AuthContext';
import PostCard from '@/components/blog/PostCard';
import Pagination from '@/components/common/Pagination';
import { PageLoader } from '@/components/common/Spinner';

const Home = () => {
  const { isAuthor } = useAuth();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await postsApi.list({
        page,
        limit: 9,
        ...(search && { search }),
        ...(category !== 'all' && { category }),
        ...(tag !== 'all' && { tag }),
        sort,
      });
      setPosts(data.posts || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.userMessage || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, tag, sort]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    postsApi
      .meta()
      .then((data) => {
        setCategories(data.categories || []);
        setTags(data.tags || []);
      })
      .catch(() => {
        // Metadata is optional enhancer; main error banner already reports DB issues
      });
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('all');
    setTag('all');
    setSort('latest');
    setPage(1);
  };

  const hasActiveFilters = Boolean(search || category !== 'all' || tag !== 'all' || sort !== 'latest');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="mb-10 flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-200 bg-gradient-to-br from-primary-600/10 via-white to-violet-500/10 p-6 dark:border-slate-800 dark:from-primary-950/50 dark:via-slate-900 dark:to-violet-950/30 sm:p-10 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <span className="badge mb-3 bg-primary-100 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300">
            AI-Powered Publishing
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Ideas, engineering &amp; stories on{' '}
            <span className="text-primary-600 dark:text-primary-400">BlogSphere AI</span>
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Discover articles written in Markdown, enhanced with Google Gemini AI, and illustrated
            via ImageKit.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3">
          {isAuthor ? (
            <Link to="/posts/new" className="btn-primary py-2.5">
              <FiPlus className="h-4 w-4" /> Write a Post
            </Link>
          ) : (
            <Link to="/register" className="btn-primary py-2.5">
              Start Writing Free
            </Link>
          )}
        </div>
      </section>

      {/* Search & Filters */}
      <section className="mb-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title, content, or tag..."
              className="input pl-10 pr-24"
            />
            <button
              type="submit"
              className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 text-xs"
            >
              Search
            </button>
          </form>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input md:w-48"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="input md:w-44"
            aria-label="Sort posts"
          >
            <option value="latest">Latest first</option>
            <option value="views">Most viewed</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>

        {(tags.length > 0 || hasActiveFilters) && (
          <div className="flex flex-wrap items-center gap-2">
            {tags.slice(0, 10).map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setTag((prev) => (prev === t.name ? 'all' : t.name));
                  setPage(1);
                }}
                className={`badge cursor-pointer transition-colors ${
                  tag === t.name
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                #{t.name}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-ghost ml-auto py-1 text-xs text-red-600 dark:text-red-400"
              >
                <FiX className="h-3.5 w-3.5" /> Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Content Area */}
      {loading ? (
        <PageLoader label="Loading articles..." />
      ) : error ? (
        <div className="card mx-auto max-w-xl p-6 text-center">
          <FiAlertCircle className="mx-auto h-8 w-8 text-amber-500" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Unable to load posts
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={loadPosts} className="btn-primary">
              Try again
            </button>
            <Link to="/status" className="btn-secondary">
              Check System Status
            </Link>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="card mx-auto max-w-lg p-10 text-center">
          <FiBookOpen className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            {hasActiveFilters ? 'No matching posts found' : 'No published posts yet'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? 'Try adjusting your search query or clearing filters.'
              : 'Sign up as an Author and publish the very first post on BlogSphere AI.'}
          </p>
          {hasActiveFilters ? (
            <button type="button" onClick={resetFilters} className="btn-secondary mt-5">
              Clear filters
            </button>
          ) : isAuthor ? (
            <Link to="/posts/new" className="btn-primary mt-5">
              <FiPlus className="h-4 w-4" /> Write first post
            </Link>
          ) : (
            <Link to="/register" className="btn-primary mt-5">
              Become an Author
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="mb-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing {posts.length} of {pagination.total} article{pagination.total === 1 ? '' : 's'}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default Home;
