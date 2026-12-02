import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { PublicLayout } from '../layouts/PublicLayout';
import { UserLayout } from '../layouts/UserLayout';
import { AdminLayout } from '../layouts/AdminLayout';

// Route Guards
import { ProtectedRoute, AdminRoute, GuestRoute } from './Guards';

// Public Pages
import { LandingPage } from '../pages/public/LandingPage';
import { FeaturesPage } from '../pages/public/FeaturesPage';
import { AboutPage } from '../pages/public/AboutPage';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { AdminLoginPage } from '../pages/auth/AdminLoginPage';

// User Dashboard Pages
import { UserDashboardPage } from '../pages/user/UserDashboardPage';
import { DocumentationPage } from '../pages/user/DocumentationPage';
import { HistoryPage } from '../pages/user/HistoryPage';
import { SavedDocsPage } from '../pages/user/SavedDocsPage';
import { GroupChatPage } from '../pages/user/GroupChatPage';
import { NotificationsPage } from '../pages/user/NotificationsPage';
import { ProfilePage } from '../pages/user/ProfilePage';
import { SettingsPage } from '../pages/user/SettingsPage';

// Admin Dashboard Pages
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { UserManagementPage } from '../pages/admin/UserManagementPage';
import { GroupManagementPage } from '../pages/admin/GroupManagementPage';
import { ChatModerationPage } from '../pages/admin/ChatModerationPage';
import { DocMonitoringPage } from '../pages/admin/DocMonitoringPage';
import { AnalyticsPage } from '../pages/admin/AnalyticsPage';
import { ActivityLogsPage } from '../pages/admin/ActivityLogsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* ── Public Pages (always accessible) ── */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>

      {/* ── Auth Pages ── */}
      <Route
        path="/login"
        element={<LoginPage />}
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      {/* Admin login is always accessible (separate auth system) */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* ── User Workspace (requires login) ── */}
      <Route element={<ProtectedRoute />}>
        <Route path="/user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboardPage />} />
          <Route path="documentation" element={<DocumentationPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="saved" element={<SavedDocsPage />} />
          <Route path="chat" element={<GroupChatPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* ── Admin Control Center (requires admin token) ── */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="groups" element={<GroupManagementPage />} />
          <Route path="moderation" element={<ChatModerationPage />} />
          <Route path="documentation" element={<DocMonitoringPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="activities" element={<ActivityLogsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      {/* ── Catch-all ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
