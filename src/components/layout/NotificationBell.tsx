import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { io } from 'socket.io-client';
import { Dropdown, DropdownItem } from '../common/Dropdown';
import { API_BASE_URL, getStoredAuthToken, notificationService, UserNotification } from '../../services/api';

const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

function getNotificationIcon(type: UserNotification['type']) {
  if (type === 'documentation') return <FileText className="h-4 w-4 text-brand-blue-500" />;
  if (type === 'chat') return <MessageSquare className="h-4 w-4 text-emerald-500" />;
  return <Sparkles className="h-4 w-4 text-brand-violet-500" />;
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export const NotificationBell: React.FC = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const token = getStoredAuthToken();

  const refresh = useCallback(async () => {
    try {
      const summary = await notificationService.getAll();
      setNotifications(summary.data);
      setUnreadCount(summary.unreadCount);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load notifications.');
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    void refresh();
    const intervalId = window.setInterval(() => { void refresh(); }, 30_000);
    const socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socket.on('new_notification', (notification: UserNotification) => {
      setNotifications((current) => [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ].slice(0, 50));
      if (!notification.readAt) setUnreadCount((count) => count + 1);
    });

    return () => {
      window.clearInterval(intervalId);
      socket.disconnect();
    };
  }, [refresh, token]);

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllRead();
      const now = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || now })));
      setUnreadCount(0);
      setError('');
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : 'Could not update notifications.');
    }
  };

  const openNotification = async (notification: UserNotification) => {
    if (!notification.readAt) {
      try {
        await notificationService.markRead(notification.id);
        setNotifications((current) => current.map((item) =>
          item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item
        ));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (markError) {
        setError(markError instanceof Error ? markError.message : 'Could not update notification.');
        return;
      }
    }
    navigate('/user/notifications');
  };

  const items: DropdownItem[] = [
    {
      id: 'header',
      label: unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications',
      icon: <CheckCheck className="h-4 w-4 text-emerald-500" />,
      onClick: () => { void markAllAsRead(); },
    },
    ...(error ? [{
      id: 'error',
      label: error,
      icon: <Bell className="h-4 w-4 text-rose-500" />,
      onClick: () => { void refresh(); },
    }] : []),
    ...(notifications.length
      ? notifications.slice(0, 5).map((notification) => ({
        id: notification.id,
        label: `${notification.readAt ? '' : '• '}${notification.title} · ${formatTime(notification.createdAt)}`,
        icon: getNotificationIcon(notification.type),
        onClick: () => { void openNotification(notification); },
      }))
      : [{
        id: 'empty',
        label: 'No notifications yet',
        icon: <Bell className="h-4 w-4 text-slate-400" />,
      }]),
    {
      id: 'view_all',
      label: 'View all notifications',
      divider: true,
      onClick: () => navigate('/user/notifications'),
    },
  ];

  return (
    <Dropdown
      trigger={(
        <button
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
          className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-dark-bg">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      )}
      items={items}
    />
  );
};
