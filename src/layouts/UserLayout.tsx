import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Sparkles, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { Sidebar } from '../components/layout/Sidebar';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { NotificationBell } from '../components/layout/NotificationBell';
import { Dropdown } from '../components/common/Dropdown';
import { Button } from '../components/common/Button';
import { cn } from '../utils/cn';
import { authService, getStoredUser } from '../services/api';

export const UserLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const currentUser = getStoredUser();
  const displayName = currentUser?.name || 'Developer';
  const displayInitials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const userDropdownItems = [
    {
      id: 'profile',
      label: 'My Profile',
      icon: <User className="w-4 h-4" />,
      onClick: () => navigate('/user/profile'),
    },
    {
      id: 'settings',
      label: 'Workspace Settings',
      icon: <Settings className="w-4 h-4" />,
      onClick: () => navigate('/user/settings'),
    },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="w-4 h-4" />,
      danger: true,
      divider: true,
      onClick: () => {
        authService.logout();
        navigate('/login', { replace: true });
      },
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Sidebar */}
      <Sidebar
        role="user"
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
          collapsed ? 'md:pl-20' : 'md:pl-64'
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-dark-surface/90 px-4 sm:px-6 backdrop-blur-md">
          {/* Left: Mobile trigger & Search */}
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Search Input */}
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search documentation, classes, APIs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-12 py-1.5 text-xs sm:text-sm rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/user/documentation" className="hidden sm:inline-block">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-300" />}
              >
                Generate Docs
              </Button>
            </Link>

            <ThemeToggle />
            <NotificationBell />

            {/* User Dropdown */}
            <Dropdown
              align="right"
              trigger={
                <div className="flex items-center gap-2 p-1 pl-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {displayInitials}
                  </div>
                  <span className="hidden lg:inline text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              }
              items={userDropdownItems}
            />
          </div>
        </header>

        {/* Routed Content View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Export as DashboardLayout too for compliance with component list requirements
export const DashboardLayout = UserLayout;
