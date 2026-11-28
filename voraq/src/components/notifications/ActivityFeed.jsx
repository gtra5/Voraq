import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useNotificationStore } from '../../stores/notificationStore';
import { markNotificationAsRead } from '../../services/notificationService';
import { formatters } from '../../utils/formatters';

// The latest notifications as a dashboard list. Reads the same store the bell
// keeps fresh (it loads on every dashboard mount), so there is no second fetch.
const ActivityFeed = ({ limit = 4 }) => {
  const navigate = useNavigate();
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const latest = notifications.slice(0, limit);

  const open = (n) => {
    if (!n.read) { markAsRead(n.id); markNotificationAsRead(n.id).catch(() => {}); }
    if (n.actionUrl) navigate(n.actionUrl);
  };

  if (latest.length === 0) {
    return (
      <p className="flex items-center gap-2.5 py-4 text-sm text-ink-3">
        <Bell size={16} strokeWidth={1.8} aria-hidden="true" /> Updates on your activity will show up here.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {latest.map((n) => (
        <li key={n.id}>
          <button type="button" onClick={() => open(n)} className="row-link w-full items-start text-left">
            <span
              className={`mt-[0.4375rem] size-1.5 shrink-0 rounded-full ${n.read ? 'bg-line-strong' : 'bg-brand'}`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">
              {!n.read && <span className="sr-only">Unread: </span>}
              <span className={`line-clamp-2 text-sm leading-snug ${n.read ? 'text-ink-2' : 'font-medium text-ink'}`}>{n.title}</span>
              <span className="mt-0.5 block text-xs text-ink-3">{formatters.relativeTime(n.createdAt)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default ActivityFeed;
