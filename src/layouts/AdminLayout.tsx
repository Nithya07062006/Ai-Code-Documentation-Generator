import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu, ShieldCheck, Settings, LogOut, ChevronDown, Activity } from 'lucide-react';
import { Sidebar } from '../components/layout/Sidebar';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { Dropdown } from '../components/common/Dropdown';
import { Badge } from '../components/common/Badge';
import { cn } from '../utils/cn';
import { authService, getStoredAdmin } from '../services/api';

export const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const currentAdmin = getStoredAdmin();

  // Enforce admin-only access check
  useEffect(() => {
    const adminToken = sessionStorage.getItem('codedocs_admin_token');
    if (!adminToken) {
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  const adminDropdownItems = [
    {
      id: 'admin_settings',
      label: 'Security & Access',
      icon: <Settings className="w-4 h-4" />,
      onClick: () => navigate('/admin/settings'),
    },
    {
      id: 'admin_logs',
      label: 'Audit Logs',
      icon: <Activity className="w-4 h-4" />,
      onClick: () => navigate('/admin/activities'),
    },
    {
      id: 'admin_logout',
      label: 'Logout Administrator',
      icon: <LogOut className="w-4 h-4" />,
      danger: true,
      divider: true,
      onClick: () => {
        authService.logout();
        navigate('/admin/login', { replace: true });
      },
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Admin Sidebar */}
      <Sidebar
        role="admin"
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
          {/* Admin controls */}
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Admin Badge */}
            <Badge variant="violet" dot className="hidden sm:inline-flex shrink-0">
              Platform Operations
            </Badge>
            <span className="hidden md:inline text-xs text-slate-500">Accounts · Usage · Document review</span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {/* Admin Dropdown */}
            <Dropdown
              align="right"
              trigger={
                <div className="flex items-center gap-2 p-1 pl-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-violet-600 to-rose-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="hidden lg:inline text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {currentAdmin?.name || 'Administrator'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              }
              items={adminDropdownItems}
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
