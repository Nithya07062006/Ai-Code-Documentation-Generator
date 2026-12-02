import React, { useEffect, useState } from 'react';
import {
  Activity,
  FileText,
  FolderGit2,
  LogIn,
  MessageSquare,
  RefreshCw,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { AdminActivityLog, AdminActivityLogPage, adminService } from '../../services/api';

const categoryStyles: Record<AdminActivityLog['category'], 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'slate'> = {
  auth: 'blue',
  documents: 'violet',
  users: 'amber',
  groups: 'emerald',
  chat: 'blue',
  system: 'slate',
};

function getCategoryIcon(category: AdminActivityLog['category']) {
  switch (category) {
    case 'auth': return LogIn;
    case 'documents': return FileText;
    case 'users': return Users;
    case 'groups': return FolderGit2;
    case 'chat': return MessageSquare;
    default: return Shield;
  }
}

function formatTimestamp(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const ActivityLogsPage: React.FC = () => {
  const [result, setResult] = useState<AdminActivityLogPage | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      adminService.getActivityLogs({ page, limit: 25, search: search.trim(), category })
        .then((data) => {
          if (active) {
            setResult(data);
            setError('');
          }
        })
        .catch((loadError) => {
          if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load audit logs.');
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, search, category]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    adminService.getActivityLogs({ page, limit: 25, search: search.trim(), category })
      .then((data) => {
        setResult(data);
        setError('');
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load audit logs.'))
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-brand-violet-500/10 p-2 text-brand-violet-500">
              <Shield className="h-5 w-5" />
            </div>
            <Badge variant="violet" dot>Audit trail</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Activity Logs</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Review account, document, group, and administration events recorded by the platform.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
          onClick={handleRefresh}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
          <span>{error}</span>
          <button type="button" className="shrink-0 font-semibold underline" onClick={handleRefresh}>Retry</button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Matching events', value: result?.total, icon: Activity, tone: 'text-violet-500 bg-violet-500/10' },
          { label: 'Events in last 24 hours', value: result?.lastDayCount, icon: LogIn, tone: 'text-blue-500 bg-blue-500/10' },
          { label: 'Current page', value: result ? `${result.page} / ${Math.max(result.totalPages, 1)}` : '—', icon: FileText, tone: 'text-emerald-500 bg-emerald-500/10' },
        ].map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-dark-surface">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</span>
              <span className={`rounded-lg p-2 ${stat.tone}`}><stat.icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {isLoading && stat.label !== 'Current page' ? '—' : (stat.value ?? 0).toLocaleString?.() ?? stat.value}
            </p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-dark-surface">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Audit events</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Newest activity appears first · 25 events per page</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search actor, action, target..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-brand-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:w-64"
              />
            </label>
            <select
              aria-label="Filter logs by event category"
              value={category}
              onChange={(event) => handleCategory(event.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-brand-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All categories</option>
              <option value="auth">Authentication</option>
              <option value="documents">Documents</option>
              <option value="users">Users</option>
              <option value="groups">Groups</option>
              <option value="chat">Chat</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading audit events...</div>
        ) : !result?.logs.length ? (
          <div className="p-12 text-center">
            <Activity className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
              {result?.total ? 'No events match these filters' : 'No audit events recorded yet'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {result?.total ? 'Try another search or category.' : 'New account, document, group, and admin actions will appear here.'}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.logs.map((log) => {
                const CategoryIcon = getCategoryIcon(log.category);
                return (
                  <article key={log.id} className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/30 sm:flex-row sm:items-start sm:px-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        <CategoryIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{log.action}</span>
                          <Badge variant={categoryStyles[log.category]}>{log.category}</Badge>
                          <Badge variant={log.actorRole === 'admin' ? 'violet' : log.actorRole === 'system' ? 'slate' : 'blue'}>
                            {log.actorRole}
                          </Badge>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="font-semibold">{log.actorName}</span>
                          {log.actorEmail && <span className="text-slate-400"> · {log.actorEmail}</span>}
                          {log.targetName && <span> → {log.targetType}: <span className="font-medium">{log.targetName}</span></span>}
                        </p>
                        {log.details && (
                          <p className="mt-1 break-words text-[11px] text-slate-500 dark:text-slate-400">{log.details}</p>
                        )}
                        {log.targetId && (
                          <p className="mt-1 break-all font-mono text-[10px] text-slate-400">ID: {log.targetId}</p>
                        )}
                      </div>
                    </div>
                    <time className="shrink-0 text-[11px] text-slate-400 sm:pt-1" dateTime={log.createdAt}>
                      {formatTimestamp(log.createdAt)}
                    </time>
                  </article>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {result.total ? `Showing ${(result.page - 1) * result.limit + 1}–${Math.min(result.page * result.limit, result.total)} of ${result.total}` : 'No results'}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1 || isLoading} onClick={() => setPage((current) => current - 1)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= result.totalPages || isLoading} onClick={() => setPage((current) => current + 1)}>
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
