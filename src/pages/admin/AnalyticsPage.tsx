import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  FileText,
  MessageSquare,
  RefreshCw,
  Users,
  UserPlus,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { AdminAnalytics, adminService } from '../../services/api';

const CHART_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#64748b'];
const TOOLTIP_STYLE = {
  backgroundColor: '#0f172a',
  border: '1px solid #334155',
  borderRadius: '10px',
  color: '#e2e8f0',
  fontSize: '12px',
};

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [days, setDays] = useState(30);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async (period: number) => {
    setIsLoading(true);
    try {
      const result = await adminService.getAnalytics(period);
      setAnalytics(result);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load platform analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics(days);
  }, [days]);

  const stats = analytics?.stats;
  const cards = [
    { label: 'Registered users', value: stats?.totalUsers, caption: `${stats?.activeUsers ?? 0} active`, icon: Users, tone: 'text-blue-500 bg-blue-500/10' },
    { label: `Docs · ${days} days`, value: stats?.periodDocs, caption: `${stats?.totalDocs ?? 0} all time`, icon: FileText, tone: 'text-violet-500 bg-violet-500/10' },
    { label: `New users · ${days} days`, value: stats?.newUsers, caption: `${stats?.averageDocsPerUser ?? 0} docs per user`, icon: UserPlus, tone: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Tokens processed', value: stats?.totalTokens, caption: `${(stats?.periodTokens ?? 0).toLocaleString()} in period`, icon: Bot, tone: 'text-amber-500 bg-amber-500/10' },
    { label: 'Groups', value: stats?.totalGroups, caption: `${stats?.totalMessages ?? 0} messages`, icon: MessageSquare, tone: 'text-cyan-500 bg-cyan-500/10' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-brand-blue-500/10 p-2 text-brand-blue-500">
              <Activity className="h-5 w-5" />
            </div>
            <Badge variant="blue" dot>Live platform data</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Platform Analytics</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Real usage, growth, documentation trends, and platform engagement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Analytics date range"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-brand-blue-500 dark:border-slate-700 dark:bg-dark-surface dark:text-slate-200"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            onClick={() => { void loadAnalytics(days); }}
            disabled={isLoading}
          >
            Refresh
          </Button>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
          <span>{error}</span>
          <button type="button" className="font-semibold underline" onClick={() => { void loadAnalytics(days); }}>Retry</button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-dark-surface">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
              <span className={`rounded-lg p-2 ${card.tone}`}><card.icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {isLoading ? '—' : (card.value ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-400">{card.caption}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-dark-surface xl:col-span-2">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Platform activity</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Documentation generated and new user registrations</p>
            </div>
            <Badge variant="violet">{days} days</Badge>
          </div>
          <div className="h-72">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">Loading activity...</div>
            ) : analytics?.activityTrends.some((item) => item.documents || item.users) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.activityTrends} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="docsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.18} />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} interval={days === 90 ? 8 : days === 30 ? 3 : 0} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="documents" name="Documents" stroke="#6366f1" strokeWidth={2} fill="url(#docsFill)" />
                  <Area type="monotone" dataKey="users" name="New users" stroke="#10b981" strokeWidth={2} fill="url(#usersFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Activity className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">No activity in this period</p>
                <p className="mt-1 text-xs text-slate-400">New registrations and generated documents will appear here.</p>
              </div>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-dark-surface">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Documentation types</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">All generated documents by type</p>
          <div className="h-64">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">Loading types...</div>
            ) : analytics?.docTypeStats.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.docTypeStats} dataKey="count" nameKey="name" cx="50%" cy="48%" innerRadius={52} outerRadius={82} paddingAngle={3}>
                    {analytics.docTypeStats.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-center text-xs text-slate-400">No documents generated yet.</div>
            )}
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-dark-surface">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Most used languages</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Share of all generated documentation</p>
          <div className="mt-4 h-64">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">Loading languages...</div>
            ) : analytics?.languageStats.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.languageStats} layout="vertical" margin={{ top: 0, right: 20, left: 12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.16} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" width={90} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value, _name, item) => [`${value} docs (${item.payload.percentage}%)`, 'Usage']} />
                  <Bar dataKey="docCount" name="Documents" radius={[0, 5, 5, 0]}>
                    {analytics.languageStats.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No language usage data yet.</div>
            )}
          </div>
        </article>

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-dark-surface">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Top documentation users</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Accounts ranked by documents generated</p>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading user activity...</div>
          ) : analytics?.topUsers.length ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {analytics.topUsers.map((user, index) => (
                <div key={`${user.email}-${index}`} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">{user.name}</p>
                      <p className="truncate text-[10px] text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.documents} docs</p>
                    <p className="text-[10px] text-slate-400">{user.tokens.toLocaleString()} tokens</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">No document activity yet.</div>
          )}
        </article>
      </section>
    </div>
  );
};
