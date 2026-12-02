import React, { useEffect, useState } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { AdminUserRecord, adminService } from '../../services/api';

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    adminService.getUsers(search)
      .then((result) => {
        if (active) setUsers(result.users);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load user accounts.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [search]);

  const toggleStatus = async (user: AdminUserRecord) => {
    setPendingUserId(user.id);
    setError('');
    try {
      const result = await adminService.toggleUserStatus(user.id);
      setUsers((current) => current.map((item) =>
        item.id === user.id ? { ...item, status: result.user.status } : item
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update this account.');
    } finally {
      setPendingUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">User Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review every registered account, its generated-document usage, and access status.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-violet-500"
          />
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
        <table className="w-full min-w-[850px] text-left text-xs">
          <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4">Account</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3">Documents</th>
              <th className="py-3.5 px-3">Tokens Used</th>
              <th className="py-3.5 px-3">Registered</th>
              <th className="py-3.5 px-4 text-right">Access Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
            {isLoading ? (
              <tr><td className="p-6 text-center" colSpan={6}>Loading accounts and usage...</td></tr>
            ) : users.length === 0 ? (
              <tr><td className="p-6 text-center text-slate-400" colSpan={6}>No user accounts found.</td></tr>
            ) : users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-slate-900 dark:text-white">{user.name}</div>
                  <div className="mt-1 font-mono text-slate-400">{user.email}</div>
                </td>
                <td className="py-3.5 px-3">
                  <Badge variant={user.status === 'active' ? 'emerald' : user.status === 'suspended' ? 'rose' : 'amber'} dot>
                    {user.status}
                  </Badge>
                </td>
                <td className="py-3.5 px-3 font-semibold">{user.documentsGenerated}</td>
                <td className="py-3.5 px-3 font-mono">{user.tokensUsed.toLocaleString()}</td>
                <td className="py-3.5 px-3 text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="py-3.5 px-4 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant={user.status === 'active' ? 'danger' : 'secondary'}
                    isLoading={pendingUserId === user.id}
                    disabled={pendingUserId !== null && pendingUserId !== user.id}
                    onClick={() => toggleStatus(user)}
                    leftIcon={user.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                  >
                    {user.status === 'active' ? 'Suspend access' : 'Restore access'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
