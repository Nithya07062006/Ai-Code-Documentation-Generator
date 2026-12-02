import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute — blocks unauthenticated users from /user/* pages.
 * If no token in localStorage → redirect to /login.
 * After login they come back to the page they tried to visit.
 */
export const ProtectedRoute: React.FC = () => {
  const token = localStorage.getItem('codedocs_token') || sessionStorage.getItem('codedocs_token');
  const location = useLocation();

  if (!token) {
    // Save the page they tried to visit so we can send them there after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

/**
 * AdminRoute — blocks non-admin users from /admin/* pages.
 * Checks sessionStorage for admin token (set only after admin login).
 */
export const AdminRoute: React.FC = () => {
  const adminToken = sessionStorage.getItem('codedocs_admin_token');
  const location = useLocation();

  if (!adminToken || adminToken === 'nithya_admin_authenticated') {
    sessionStorage.removeItem('codedocs_admin_token');
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

/**
 * GuestRoute — keep signed-in users out of account creation.
 * The login form itself remains accessible so a user can switch accounts.
 */
export const GuestRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('codedocs_token') || sessionStorage.getItem('codedocs_token');

  if (token) {
    return <Navigate to="/user/dashboard" replace />;
  }

  return <>{children}</>;
};
