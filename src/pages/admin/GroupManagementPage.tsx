import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarDays, FolderGit2, MessageSquare, RefreshCw, Search, Shield, Trash2, Users } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { AdminGroupRecord, adminService } from '../../services/api';

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const GroupManagementPage: React.FC = () => {
  const [groups, setGroups] = useState<AdminGroupRecord[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await adminService.getGroups();
      setGroups(result.groups);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load groups.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;
    return groups.filter((group) => [
      group.name,
      group.description,
      group.category,
      group.creator?.name || '',
      group.creator?.email || '',
    ].some((value) => value.toLowerCase().includes(query)));
  }, [groups, search]);

  const totalMembers = groups.reduce((sum, group) => sum + group.memberCount, 0);
  const totalMessages = groups.reduce((sum, group) => sum + group.messageCount, 0);

  const handleDelete = async (group: AdminGroupRecord) => {
    const confirmed = window.confirm(
      `Delete "${group.name}" and all ${group.messageCount} message(s) in it? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(group.id);
    setError('');
    try {
      await adminService.deleteGroup(group.id);
      setGroups((current) => current.filter((item) => item.id !== group.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete the group.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-brand-violet-500/10 p-2 text-brand-violet-500">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <Badge variant="violet" dot>Workspace oversight</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Group Management</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Review real workspaces, membership, activity, and group ownership.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
          onClick={() => { void loadGroups(); }}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
          <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{error}</span>
          <button type="button" className="shrink-0 font-semibold underline" onClick={() => { void loadGroups(); }}>Retry</button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total groups', value: groups.length, icon: FolderGit2, color: 'text-violet-500 bg-violet-500/10' },
          { label: 'Total memberships', value: totalMembers, icon: Users, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'Messages', value: totalMessages, icon: MessageSquare, color: 'text-emerald-500 bg-emerald-500/10' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-dark-surface">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</span>
              <span className={`rounded-lg p-2 ${stat.color}`}><stat.icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {isLoading ? '—' : stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-dark-surface">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Platform workspaces</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {search ? `${filteredGroups.length} matching of ${groups.length} groups` : `${groups.length} groups`}
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search groups or owners..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-brand-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading platform groups...</div>
        ) : filteredGroups.length === 0 ? (
          <div className="p-12 text-center">
            <FolderGit2 className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
              {groups.length ? 'No groups match your search' : 'No groups have been created'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {groups.length ? 'Try another group name, category, or owner.' : 'Groups created in the user chat workspace will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Group</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Activity</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredGroups.map((group) => (
                  <tr key={group.id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 rounded-lg bg-brand-violet-500/10 p-2 text-brand-violet-500">
                          <FolderGit2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white">{group.name}</p>
                          <p className="mt-1 max-w-sm truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {group.description || 'No description provided'}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <Badge variant="slate">{group.category}</Badge>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                              <Users className="h-3 w-3" />{group.memberCount} members
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {group.creator ? (
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {group.creator.name.slice(0, 2).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{group.creator.name}</p>
                            <p className="text-[10px] text-slate-400">{group.creator.email}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400"><Shield className="h-3 w-3" />Unknown owner</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                        <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />{group.messageCount} messages
                      </div>
                      {group.latestMessage && (
                        <p className="mt-1 max-w-[190px] truncate text-[10px] text-slate-400">
                          {group.latestMessage.text}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />{formatDate(group.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        isLoading={deletingId === group.id}
                        disabled={deletingId !== null}
                        onClick={() => { void handleDelete(group); }}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
