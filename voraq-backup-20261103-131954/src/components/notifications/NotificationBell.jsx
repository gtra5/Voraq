import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell as BellIcon, CheckCheck } from 'lucide-react';
import { useNotificationStore } from '../../stores/notificationStore';
import NotificationList from './NotificationList';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } from '../../services/notificationService';

const PLACEMENTS = {
  'bottom-end': 'top-full right-0 mt-2 origin-top-right',
  'top-start': 'bottom-full left-0 mb-2 origin-bottom-left',
};

const NotificationBell = ({ placement = 'bottom-end' }) => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, setNotifications, setUnreadCount } = useNotificationStore();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications({ limit: 30 });
      setNotifications(res.notifications || []);
      if (res.unreadCount != null) setUnreadCount(res.unreadCount);
    } catch { /* keep the cached list */ } finally { setLoading(false); }
  }, [setNotifications, setUnreadCount]);

  useEffect(() => { Promise.resolve().then(() => load()); }, [load]);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const handleMarkRead = (n) => { if (n.read) return; markAsRead(n.id); markNotificationAsRead(n.id).catch(() => {}); };
  const handleMarkAllRead = async () => { markAllAsRead(); try { await markAllNotificationsAsRead(); } catch { /* optimistic */ } };
  const handleDelete = (n) => { removeNotification(n.id); deleteNotification(n.id).catch(() => {}); };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        className={`relative flex size-10 items-center justify-center rounded-full transition-colors hover:bg-sunken hover:text-ink ${open ? 'bg-sunken text-ink' : 'text-ink-2'}`}
      >
        <BellIcon size={18} strokeWidth={1.8} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[0.625rem] font-bold leading-none text-on-brand tabular-nums ring-2 ring-surface">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={`absolute z-50 w-[22rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-pop)] ${PLACEMENTS[placement]}`}>
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unreadCount > 0 && (
              <button type="button" onClick={handleMarkAllRead} className="link text-[0.8125rem]">
                <CheckCheck size={14} aria-hidden="true" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[min(26rem,60vh)] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex flex-col gap-3 p-4">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12" />)}
              </div>
            ) : (
              <NotificationList
                notifications={notifications}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                onNavigate={(url) => { setOpen(false); navigate(url); }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
