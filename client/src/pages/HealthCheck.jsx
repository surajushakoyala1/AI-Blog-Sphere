import { useCallback, useEffect, useState } from 'react';
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiXCircle,
  FiRefreshCw,
} from 'react-icons/fi';
import api from '@/api/axios';

const PHASES = [
  { id: 1, title: 'Project Foundation & Health Check' },
  { id: 2, title: 'JWT Auth (httpOnly cookies) & RBAC' },
  { id: 3, title: 'MongoDB Models (User, Post, Comment)' },
  { id: 4, title: 'Blog Post CRUD Backend API' },
  { id: 5, title: 'Frontend Auth Pages & Protected Routes' },
  { id: 6, title: 'Public Blog Feed, Search & Filters' },
  { id: 7, title: 'Markdown Editor (@uiw/react-md-editor)' },
  { id: 8, title: 'ImageKit Media Upload Integration' },
  { id: 9, title: 'Gemini AI Assistant Endpoints & Panel' },
  { id: 10, title: 'Authenticated Comments System' },
  { id: 11, title: 'Author & User Profile Dashboard' },
  { id: 12, title: 'Admin Management Console' },
  { id: 13, title: 'Testing, Hardening & Production Polish' },
];

const StatusBadge = ({ ok, labelOk, labelWarn }) => (
  <span
    className={`badge ${
      ok
        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
    }`}
  >
    {ok ? <FiCheckCircle className="h-3.5 w-3.5" /> : <FiAlertTriangle className="h-3.5 w-3.5" />}
    {ok ? labelOk : labelWarn}
  </span>
);

const HealthCheck = () => {
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const checkHealth = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const response = await api.get('/health');
      setData(response.data);
      setStatus('success');
    } catch (err) {
      setData(null);
      setErrorMessage(
        err.userMessage || 'Could not reach the backend server. Ensure it is running on port 5000.'
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            System Status
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live backend connectivity and external service configuration check.
          </p>
        </div>
        <button
          type="button"
          onClick={checkHealth}
          disabled={status === 'loading'}
          className="btn-secondary"
        >
          <FiRefreshCw className={`h-4 w-4 ${status === 'loading' ? 'animate-spin' : ''}`} />
          Re-check
        </button>
      </div>

      <section className="card mb-8 p-6">
        {status === 'loading' && (
          <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <FiRefreshCw className="h-5 w-5 animate-spin text-primary-600" />
            Pinging backend API...
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <FiXCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Backend Unreachable</p>
              <p className="mt-1">{errorMessage}</p>
            </div>
          </div>
        )}

        {status === 'success' && data && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              <StatusBadge ok labelOk="API Online" labelWarn="API Offline" />
              <StatusBadge
                ok={data.database?.status === 'connected'}
                labelOk="MongoDB Connected"
                labelWarn={`MongoDB: ${data.database?.status || 'disconnected'}`}
              />
              <StatusBadge
                ok={Boolean(data.services?.gemini)}
                labelOk="Gemini AI Configured"
                labelWarn="Gemini AI: Missing Key"
              />
              <StatusBadge
                ok={Boolean(data.services?.imagekit)}
                labelOk="ImageKit Configured"
                labelWarn="ImageKit: Missing Keys"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Environment
                    </th>
                    <td className="py-2 font-mono text-xs">{data.environment}</td>
                  </tr>
                  <tr>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      API Version
                    </th>
                    <td className="py-2 font-mono text-xs">v{data.version}</td>
                  </tr>
                  <tr>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">
                      Timestamp
                    </th>
                    <td className="py-2 font-mono text-xs">{data.timestamp}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section className="card p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          Implemented Phases (13/13)
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PHASES.map((phase) => (
            <div
              key={phase.id}
              className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200"
            >
              <FiCheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium">{phase.title}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HealthCheck;
