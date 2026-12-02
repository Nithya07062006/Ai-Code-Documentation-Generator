import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileCode2,
  History,
  Bookmark,
  MessageSquare,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Users,
  FolderGit2,
  FileSearch,
  BarChart3,
  ListCheck,
  Code2,
  X,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { authService, getStoredAdmin, getStoredUser } from '../../services/api';

export interface SidebarProps {
  role: 'user' | 'admin';
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const navigate = useNavigate();

  const userNavItems = [
    { label: 'Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Generate Docs', path: '/user/documentation', icon: FileCode2 },
    { label: 'Doc History', path: '/user/history', icon: History },
    { label: 'Saved Docs', path: '/user/saved', icon: Bookmark },
    { label: 'Group Chat', path: '/user/chat', icon: MessageSquare },
    { label: 'Notifications', path: '/user/notifications', icon: Bell },
    { label: 'My Profile', path: '/user/profile', icon: User },
    { label: 'Settings', path: '/user/settings', icon: Settings },
  ];

  const adminNavItems = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Accounts & Access', path: '/admin/users', icon: Users },
    { label: 'Groups', path: '/admin/groups', icon: FolderGit2 },
    { label: 'Chat Moderation', path: '/admin/moderation', icon: ShieldAlert },
    { label: 'Generated Documents', path: '/admin/documentation', icon: FileSearch },
    { label: 'Platform Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Audit Logs', path: '/admin/activities', icon: ListCheck },
    { label: 'Admin Settings', path: '/admin/settings', icon: Settings },
  ];

  const navItems = role === 'admin' ? adminNavItems : userNavItems;

  const currentUser = getStoredUser();
  const currentAdmin = getStoredAdmin();

  const displayName = role === 'admin' ? currentAdmin?.name || 'Administrator' : currentUser?.name || 'Developer';
  const displayEmail = role === 'admin' ? currentAdmin?.email || '' : currentUser?.email || 'developer@codedocs.in';
  const initials = displayName.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => {
    authService.logout();
    navigate(role === 'admin' ? '/admin/login' : '/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      {/* Brand & Top Header */}
      <div>
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
          <div className={cn('flex items-center gap-2.5 overflow-hidden transition-all', collapsed ? 'justify-center w-full' : '')}>
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md',
                role === 'admin'
                  ? 'bg-gradient-to-tr from-brand-violet-600 to-rose-500 shadow-brand-violet-500/20'
                  : 'bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600 shadow-brand-blue-500/20'
              )}
            >
              <Code2 className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                  CodeDocs AI
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {role === 'admin' ? 'Admin Control' : 'Developer Suite'}
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-12rem)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative',
                    collapsed ? 'justify-center px-2' : '',
                    isActive
                      ? role === 'admin'
                        ? 'bg-brand-violet-500/10 text-brand-violet-600 dark:text-brand-violet-400 font-semibold border border-brand-violet-500/20 shadow-sm'
                        : 'bg-brand-blue-500/10 text-brand-blue-600 dark:text-brand-blue-400 font-semibold border border-brand-blue-500/20 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  )
                }
              >
                <Icon
                  className={cn(
                    'w-5 h-5 shrink-0 transition-colors',
                    role === 'admin'
                      ? 'group-hover:text-brand-violet-500'
                      : 'group-hover:text-brand-blue-500'
                  )}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile & Logout */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {/* User Card */}
        <div
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60',
            collapsed ? 'justify-center p-1.5' : ''
          )}
        >
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 text-white',
              role === 'admin'
                ? 'bg-gradient-to-tr from-brand-violet-600 to-rose-600'
                : 'bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600'
            )}
          >
            {initials}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
                {displayName}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {displayEmail}
              </span>
            </div>
          )}
        </div>

        {/* Action buttons: Collapse & Logout */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLogout}
            title="Logout session"
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 px-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors flex-1',
              collapsed ? 'w-full' : ''
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col fixed inset-y-0 left-0 z-30 bg-white dark:bg-dark-surface border-r border-slate-200 dark:border-slate-800/80 transition-all duration-300 ease-in-out',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex flex-col w-72 max-w-[85vw] bg-white dark:bg-dark-surface shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
