import { formatters } from '../../utils/formatters';
import { Briefcase, UserCheck, CalendarClock, FileText, MessageSquare, Megaphone, Bell, X } from 'lucide-react';

const TYPE_ICONS = {
  job_alert: Briefcase, application_received: UserCheck, application_status: FileText,
  interview_scheduled: CalendarClock, job_offer: Briefcase, application_rejected: UserCheck,
  profile_view: Bell, message: MessageSquare, system: Megaphone, new_message: MessageSquare,
};

const NotificationList = ({ notifications = [], onMarkRead, onDelete, onNavigate }) => {
  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-10 text-center">
        <Bell size={24} strokeWidth={1.6} className="text-ink-3" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-ink">You're all caught up</p>
        <p className="mt-1 text-[0.8125rem] text-ink-3">Application updates and messages will show up here.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {notifications.map((n) => {
        const IconEl = TYPE_ICONS[n.type] || Bell;
        const open = () => { onMarkRead(n); if (n.actionUrl && onNavigate) onNavigate(n.actionUrl); };
        return (
          <li key={n.id} className={`group relative flex items-start ${n.read ? '' : 'bg-brand-soft/40'}`}>
            <button type="button" onClick={open} className="flex min-w-0 flex-1 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-sunken">
              <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${n.read ? 'bg-sunken text-ink-3' : 'bg-brand-soft text-brand-ink'}`}>
                <IconEl size={15} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 pr-6">
                <span className={`block text-sm leading-snug ${n.read ? 'font-medium text-ink-2' : 'font-semibold text-ink'}`}>{n.title}</span>
                {n.message && <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-snug text-ink-3">{n.message}</span>}
                <span className="mt-1 block text-xs text-ink-3">
                  {!n.read && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-brand align-middle" aria-hidden="true" />}
                  {!n.read && <span className="sr-only">Unread · </span>}
                  {formatters.relativeTime(n.createdAt)}
                </span>
              </span>
            </button>
            {onDelete && (
              <button
                type="button"
                aria-label={`Delete notification: ${n.title}`}
                onClick={() => onDelete(n)}
                className="absolute top-2.5 right-2 flex size-7 items-center justify-center rounded-full text-ink-3 transition hover:bg-line hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default NotificationList;
