import { Navigate, useLocation, Link } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from './Spinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Verifying session..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          <FiLock className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This page requires <strong>{allowedRoles.join(' or ')}</strong> permissions. Your
          current role is <strong className="capitalize">{user.role}</strong>.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Back to Home
        </Link>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
