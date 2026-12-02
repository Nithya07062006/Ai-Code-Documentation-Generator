import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Check, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/Button';
import {
  notificationService,
  UserNotification,
} from '../../services/api';

function getNotificationIcon(type: UserNotification['type']) {
  if (type === 'documentation') return <FileText className="h-5 w-5 text-brand-blue-500" />;
  if (type === 'chat') return <MessageSquare className="h-5 w-5 text-emerald-500" />;
  return <Sparkles className="h-5 w-5 text-brand-violet-500" />;
}

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  const loadNotifications = useCallback(async () => {
    try {
      const summary = await notificationService.getAll();
      setNotifications(summary.data);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load notifications.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllRead();
      const now = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || now })));
      setError('');
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update notifications.');
    }
  };

  const markAsRead = async (notification: UserNotification) => {
    if (notification.readAt) return;
    try {
      await notificationService.markRead(notification.id);
      setNotifications((current) => current.map((item) =>
        item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item
      ));
      setError('');
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update notification.');
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Notifications Center</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Updates for generated documents and messages in your groups.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Check className="w-3.5 h-3.5" />}
          onClick={markAllAsRead}
          disabled={!unreadCount}
        >
          Mark All as Read
        </Button>
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 text-sm text-rose-500">
          <span>{error}</span>
          <button type="button" className="underline" onClick={() => { void loadNotifications(); }}>Retry</button>
        </div>
      )}

      <div className="space-y-3">
        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
            <Bell className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">You’re all caught up</p>
            <p className="mt-1 text-xs text-slate-400">New activity will appear here.</p>
          </div>
        ) : notifications.map((item) => (
          <article
            key={item.id}
            className={`p-4 rounded-xl border flex items-start gap-4 transition-colors ${
              item.readAt
                ? 'bg-white dark:bg-dark-surface/50 border-slate-200 dark:border-slate-800/80 text-slate-500'
                : 'bg-white dark:bg-dark-surface border-brand-blue-500/30 text-slate-900 dark:text-white shadow-xs'
            }`}
          >
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
              {getNotificationIcon(item.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold">{item.title}</h3>
                <time className="text-[11px] text-slate-400 shrink-0" dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.description}</p>
            </div>
            {!item.readAt && (
              <button
                type="button"
                onClick={() => { void markAsRead(item); }}
                className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold text-brand-blue-600 hover:bg-brand-blue-50 dark:text-brand-blue-400 dark:hover:bg-brand-blue-950/30"
              >
                Mark read
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
