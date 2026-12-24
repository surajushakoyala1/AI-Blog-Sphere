import { Link, Route, Routes } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProtectedRoute from '@/components/common/ProtectedRoute';

import Home from '@/pages/blog/Home';
import PostDetail from '@/pages/blog/PostDetail';
import CreatePost from '@/pages/blog/CreatePost';
import EditPost from '@/pages/blog/EditPost';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Dashboard from '@/pages/dashboard/Dashboard';
import Profile from '@/pages/profile/Profile';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import HealthCheck from '@/pages/HealthCheck';

const NotFound = () => (
  <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
    <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
      404
    </p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
      The page you are looking for does not exist.
    </p>
    <Link to="/" className="btn-primary mt-6">
      Back to Explore
    </Link>
  </div>
);

const App = () => (
  <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <Navbar />
    <main className="flex-1">
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/posts/:slug" element={<PostDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/status" element={<HealthCheck />} />

        {/* Authenticated (any role) */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Author & Admin */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['author', 'admin']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/posts/new"
          element={
            <ProtectedRoute allowedRoles={['author', 'admin']}>
              <CreatePost />
            </ProtectedRoute>
          }
        />
        <Route
          path="/posts/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['author', 'admin']}>
              <EditPost />
            </ProtectedRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
  </div>
);

export default App;
