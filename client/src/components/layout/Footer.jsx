import { Link } from 'react-router-dom';
import { FiFeather } from 'react-icons/fi';

const Footer = () => (
  <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
      <Link
        to="/"
        className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200"
      >
        <FiFeather className="h-4 w-4 text-primary-600 dark:text-primary-400" />
        <span>BlogSphere AI</span>
      </Link>

      <p className="text-center">
        &copy; {new Date().getFullYear()} BlogSphere AI. React, Express, MongoDB Atlas, Gemini AI
        &amp; ImageKit.
      </p>

      <div className="flex items-center gap-4">
        <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400">
          Explore
        </Link>
        <Link to="/status" className="hover:text-primary-600 dark:hover:text-primary-400">
          System Status
        </Link>
      </div>
    </div>
  </footer>
);

export default Footer;
