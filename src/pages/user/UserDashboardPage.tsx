import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  FileCode2,
  FileText,
  Plus,
  Users,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { StatCard } from '../../components/ui/StatCard';
import { docService, getStoredUser, UserDashboardSummary } from '../../services/api';

const languageFilters = (summary: UserDashboardSummary | null): string[] => [
  'All',
  ...(summary?.languageStats.map((item) => item.name) || []),
];

export const UserDashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<UserDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterLang, setFilterLang] = useState('All');
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);
  const currentUser = getStoredUser();
  const welcomeName = currentUser?.name || 'Developer';

  useEffect(() => {
    let active = true;
    docService.getDashboardSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load your dashboard data.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredDocs = useMemo(() => {
    const docs = summary?.recentDocs || [];
    return filterLang === 'All'
      ? docs
      : docs.filter((doc) => doc.language.toLowerCase() === filterLang.toLowerCase());
  }, [filterLang, summary]);

  const handleCopySummary = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDocId(id);
      window.setTimeout(() => setCopiedDocId(null), 2000);
    } catch {
      setError('Could not copy the document summary. Check clipboard permissions and try again.');
    }
  };

  const stats = summary?.stats;
  const cards = [
    {
      title: 'Total Documentation',
      value: stats?.totalDocs ?? 0,
      iconName: 'FileText',
      description: 'Documents you generated',
      variant: 'blue' as const,
    },
    {
      title: 'Generated This Week',
      value: stats?.generatedThisWeek ?? 0,
      iconName: 'Zap',
      description: 'From the last 7 days',
      variant: 'violet' as const,
    },
    {
      title: 'Saved Documents',
      value: stats?.savedDocs ?? 0,
      iconName: 'Bookmark',
      description: 'Your bookmarked docs',
      variant: 'amber' as const,
    },
    {
      title: 'Groups Joined',
      value: stats?.groupsJoined ?? 0,
      iconName: 'Users',
      description: 'Your group memberships',
      variant: 'emerald' as const,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Welcome back, {welcomeName}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            This dashboard reflects your saved account and documentation data.
          </p>
        </div>
        <Link to="/user/documentation">
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
            Generate New Documentation
          </Button>
        </Link>
      </header>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6" aria-label="Your account statistics">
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

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-dark-surface p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Language Distribution</h2>
            <p className="text-xs text-slate-400">Based on your saved generated documents</p>
          </div>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">Loading your data...</div>
          ) : summary?.languageStats.length ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.languageStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={3}
                    dataKey="docCount"
                    nameKey="name"
                  >
                    {summary.languageStats.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [`${value} document${value === 1 ? '' : 's'}`, name]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Legend verticalAlign="bottom" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <FileCode2 className="w-9 h-9 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">No language data yet</p>
              <p className="mt-1 text-xs text-slate-400">Generate a document to see your distribution.</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-dark-surface p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Generation Activity</h2>
            <p className="text-xs text-slate-400">Actual documents generated per day over the last 7 days (UTC)</p>
          </div>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">Loading your activity...</div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summary?.generationTrends || []}>
                  <defs>
                    <linearGradient id="userDashboardDocs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    formatter={(value: number) => [`${value} document${value === 1 ? '' : 's'}`, 'Generated']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="documents" name="Documents" stroke="#3b82f6" strokeWidth={2.5} fill="url(#userDashboardDocs)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-dark-surface p-5 border border-slate-200 dark:border-slate-800">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/user/documentation"
            className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-brand-blue-500/10 border border-slate-200/80 dark:border-slate-800 transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-brand-blue-500/10 text-brand-blue-500 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </span>
            <span>
              <span className="block text-xs font-bold text-slate-900 dark:text-white">Generate documentation</span>
              <span className="block text-[10px] text-slate-500">Document source code with AI</span>
            </span>
          </Link>
          <Link
            to="/user/saved"
            className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-amber-500/10 border border-slate-200/80 dark:border-slate-800 transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Bookmark className="w-4 h-4" />
            </span>
            <span>
              <span className="block text-xs font-bold text-slate-900 dark:text-white">Open saved documents</span>
              <span className="block text-[10px] text-slate-500">View your bookmarked documentation</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-dark-surface p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Recent Documents</h2>
            <p className="text-xs text-slate-400">Latest documents saved to your account</p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {languageFilters(summary).map((language) => (
              <button
                key={language}
                type="button"
                onClick={() => setFilterLang(language)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                  filterLang === language
                    ? 'bg-brand-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {language}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3 pr-3">Title</th>
                <th className="pb-3 px-2">Type</th>
                <th className="pb-3 px-2">Language</th>
                <th className="pb-3 px-2">Tokens</th>
                <th className="pb-3 px-2">Generated</th>
                <th className="pb-3 pl-2 text-right">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-600 dark:text-slate-300">
              {isLoading ? (
                <tr><td className="py-6 text-center" colSpan={6}>Loading your documents...</td></tr>
              ) : filteredDocs.length === 0 ? (
                <tr>
                  <td className="py-10 text-center" colSpan={6}>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      {summary?.recentDocs.length ? 'No recent documents match this language.' : 'You have not generated any documents yet.'}
                    </p>
                    {!summary?.recentDocs.length && (
                      <Link to="/user/documentation" className="mt-2 inline-flex items-center gap-1 text-brand-blue-500 hover:underline">
                        Generate your first document <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    )}
                  </td>
                </tr>
              ) : filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-3 font-medium text-slate-900 dark:text-white">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="w-4 h-4 text-brand-blue-500 shrink-0" />
                      <span className="truncate max-w-[190px]">{doc.title}</span>
                      {doc.isSaved && <Bookmark className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />}
                    </div>
                  </td>
                  <td className="py-3 px-2">{doc.docType}</td>
                  <td className="py-3 px-2"><Badge variant="blue">{doc.language}</Badge></td>
                  <td className="py-3 px-2 font-mono text-slate-400">{doc.tokensUsed.toLocaleString()}</td>
                  <td className="py-3 px-2 text-slate-400">{new Date(doc.createdAt).toLocaleString()}</td>
                  <td className="py-3 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleCopySummary(doc.id, doc.snippetPreview)}
                      disabled={!doc.snippetPreview}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-400 hover:bg-slate-200 hover:text-slate-900 disabled:opacity-40 dark:hover:bg-slate-700 dark:hover:text-white"
                      aria-label={`Copy summary of ${doc.title}`}
                    >
                      {copiedDocId === doc.id ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : 'Copy summary'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-400">
            {isLoading ? 'Loading...' : `Showing ${filteredDocs.length} of ${summary?.stats.totalDocs || 0} documents`}
          </span>
          <Link to="/user/history" className="text-brand-blue-500 hover:underline font-semibold flex items-center gap-1">
            View full history <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </section>
    </div>
  );
};
