import React, { useEffect, useState } from 'react';
import { Activity, ArrowRight, FileCode2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { adminService } from '../../services/api';

type AdminOverview = Awaited<ReturnType<typeof adminService.getStats>>;

export const AdminDashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminService.getStats()
      .then((result) => {
        if (active) setOverview(result);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load platform overview.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const stats = overview?.stats;
  const cards = [
    { title: 'Registered Users', value: stats?.totalUsers ?? 0, iconName: 'Users', description: 'Developer accounts', variant: 'violet' as const },
    { title: 'Active Accounts', value: stats?.activeUsers ?? 0, iconName: 'Activity', description: 'Currently allowed access', variant: 'emerald' as const },
    { title: 'Generated Documents', value: stats?.totalDocs ?? 0, iconName: 'FileCode', description: 'Saved across all users', variant: 'blue' as const },
    { title: 'Tokens Recorded', value: stats?.totalTokensUsed ?? 0, iconName: 'Zap', description: 'Across generated documents', variant: 'amber' as const },
  ];

  return (
    <div className="space-y-7">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Platform Administration</h1>
            <Badge variant="violet" dot>Admin</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage account access and review platform-wide documentation activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/users" className="inline-flex items-center gap-2 rounded-lg bg-brand-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-violet-700">
            <Users className="h-4 w-4" /> Manage users
          </Link>
          <Link to="/admin/documentation" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            <FileCode2 className="h-4 w-4" /> Review documents
          </Link>
        </div>
      </header>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={isLoading ? '…' : card.value.toLocaleString()}
            iconName={card.iconName}
            description={card.description}
            variant={card.variant}
          />
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">Recent accounts</h2>
              <p className="text-xs text-slate-500 mt-1">Latest user registrations</p>
            </div>
            <Link to="/admin/users" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-violet-500">
              All users <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <p className="p-5 text-sm text-slate-500">Loading accounts...</p>
            ) : overview?.recentUsers.length ? overview.recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge variant={user.status === 'active' ? 'emerald' : 'rose'} dot>{user.status}</Badge>
                  <span className="text-xs text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            )) : (
              <p className="p-5 text-sm text-slate-500">No user registrations yet.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">Latest generated documents</h2>
              <p className="text-xs text-slate-500 mt-1">Platform-wide user activity</p>
            </div>
            <Link to="/admin/documentation" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-violet-500">
              Review all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <p className="p-5 text-sm text-slate-500">Loading document activity...</p>
            ) : overview?.recentDocs.length ? overview.recentDocs.map((document) => (
              <div key={document.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-brand-blue-500/10 p-2 text-brand-blue-500">
                    <FileCode2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{document.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {document.owner?.name || 'Deleted account'} · {document.docType} · {document.language}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-mono text-slate-500">{document.tokensUsed.toLocaleString()} tokens</p>
                  <p className="mt-1 text-[11px] text-slate-400">{new Date(document.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            )) : (
              <div className="p-5 text-sm text-slate-500">
                {error ? 'Document activity is unavailable.' : 'No documents have been generated yet.'}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 px-5 py-3 text-xs text-slate-500">
            <Activity className="h-4 w-4 text-brand-violet-500" />
            Usage and moderation controls are separate from the developer workspace.
          </div>
        </section>
      </div>
    </div>
  );
};
