import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiUserPlus, FiFeather } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'reader',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      toast.success(`Account created! Welcome, ${data.user.name}.`);
      navigate(data.user.role === 'author' ? '/dashboard' : '/', { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <FiFeather className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create account</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Join BlogSphere AI as a Reader or Author
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="label">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Jane Doe"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="label">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              className="input"
            />
          </div>

          <div>
            <label className="label">Account role</label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'reader', title: 'Reader', desc: 'Read & comment' },
                { id: 'author', title: 'Author', desc: 'Write & publish' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, role: option.id }))}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    form.role === option.id
                      ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600 dark:border-primary-500 dark:bg-primary-950/40'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {option.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{option.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="label">
              Password (min 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Create a strong password"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="label">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              placeholder="Repeat password"
              className="input"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            <FiUserPlus className="h-4 w-4" />
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
