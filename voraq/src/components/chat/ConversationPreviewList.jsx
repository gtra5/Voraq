import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { formatters } from '../../utils/formatters';
import Avatar from './Avatar';

const otherName = (conv, fallback) => {
  const o = conv.other;
  if (!o) return fallback;
  return o.firstName ? `${o.firstName} ${o.lastName || ''}`.trim() : (o.company?.name || fallback);
};

// Latest conversations as a compact list for dashboard sections.
const ConversationPreviewList = ({ conversations = [], loading = false, fallbackName = 'Employer', limit = 3 }) => {
  if (loading) {
    return (
      <div className="flex flex-col gap-2 py-3" aria-hidden="true">
        {Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-11" />)}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <p className="flex items-center gap-2.5 py-4 text-sm text-ink-3">
        <MessageSquare size={16} strokeWidth={1.8} aria-hidden="true" />
        No conversations yet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {conversations.slice(0, limit).map((conv) => (
        <li key={conv.id}>
          <Link to={`/chat?conversation=${conv.id}`} className="row-link">
            <Avatar user={conv.other} size="sm" />
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm text-ink ${conv.unreadCount > 0 ? 'font-semibold' : 'font-medium'}`}>{otherName(conv, fallbackName)}</p>
              <p className="truncate text-[0.8125rem] text-ink-3">
                {conv.lastMessage?.content ? formatters.truncate(conv.lastMessage.content, 60) : 'Start the conversation'}
              </p>
            </div>
            {conv.unreadCount > 0 && (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-[0.6875rem] font-semibold text-on-brand tabular-nums">
                <span className="sr-only">Unread: </span>{conv.unreadCount}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default ConversationPreviewList;
