import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiFeather,
  FiPlus,
  FiLogOut,
  FiUser,
  FiLayout,
  FiShield,
} from 'react-icons/fi';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import Avatar from '@/components/common/Avatar';
import RoleBadge from '@/components/common/RoleBadge';

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
    isActive
      ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800'
  }`;

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user, isAuthenticated, isAuthor, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out');
      setMobileOpen(false);
      navigate('/');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to log out');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
            <FiFeather className="h-5 w-5" />
          </span>
          <span>
            BlogSphere <span className="text-primary-600 dark:text-primary-400">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Explore
          </NavLink>

          {isAuthor && (
            <NavLink to="/dashboard" className={navLinkClass}>
              <FiLayout className="h-4 w-4" />
              Dashboard
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <FiShield className="h-4 w-4" />
              Admin
            </NavLink>
          )}

          <NavLink to="/status" className={navLinkClass}>
            Status
          </NavLink>

          <span className="mx-2 h-5 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost p-2"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
          </button>

          {isAuthenticated ? (
            <div className="ml-1 flex items-center gap-2">
              {isAuthor && (
                <Link to="/posts/new" className="btn-primary py-1.5">
                  <FiPlus className="h-4 w-4" />
                  Write
                </Link>
              )}

              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                title={`${user.name} (${user.role})`}
              >
                <Avatar src={user.avatar?.url} name={user.name} size="sm" />
                <span className="hidden max-w-[120px] truncate text-sm font-medium lg:inline">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-ghost p-2 text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                aria-label="Log out"
                title="Log out"
              >
                <FiLogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Link to="/login" className="btn-ghost py-1.5">
                Log in
              </Link>
              <Link to="/register" className="btn-primary py-1.5">
                Sign up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost p-2"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn-ghost p-2"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Explore
            </NavLink>
            {isAuthor && (
              <>
                <NavLink
                  to="/posts/new"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <FiPlus className="h-4 w-4" />
                  Write Post
                </NavLink>
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <FiLayout className="h-4 w-4" />
                  Dashboard
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <FiShield className="h-4 w-4" />
                Admin Console
              </NavLink>
            )}
            <NavLink to="/status" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              System Status
            </NavLink>

            <div className="mt-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Avatar src={user.avatar?.url} name={user.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <RoleBadge role={user.role} />
                  </Link>
                  <div className="flex gap-2">
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary flex-1"
                    >
                      <FiUser className="h-4 w-4" /> Profile
                    </Link>
                    <button type="button" onClick={handleLogout} className="btn-danger flex-1">
                      <FiLogOut className="h-4 w-4" /> Log out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary flex-1"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary flex-1"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
