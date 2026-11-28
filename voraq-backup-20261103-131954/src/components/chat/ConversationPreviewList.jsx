import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { formatters } from '../../utils/formatters';
import Avatar from './Avatar';

const otherName = (conv, fallback) => {
  const o = conv.other;
  if (!o) return fallback;
  return o.firstName ? `${o.firstName} ${o.lastName || ''}`.trim() : (o.company?.name || fallback);
};

// Latest conversations as a compact list for dashboard side panels.
const ConversationPreviewList = ({ conversations = [], loading = false, fallbackName = 'Employer', limit = 3 }) => {
  if (loading) {
    return (
      <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">
        {Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-12" />)}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex items-center gap-3 px-5 pb-6 text-sm text-ink-3 sm:px-6">
        <MessageSquare size={18} aria-hidden="true" />
        No conversations yet.
      </div>
    );
  }

  return (
    <ul className="pb-2">
      {conversations.slice(0, limit).map((conv) => (
        <li key={conv.id}>
          <Link to={`/chat?conversation=${conv.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-sunken/60 sm:px-6">
            <Avatar user={conv.other} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{otherName(conv, fallbackName)}</p>
              <p className="truncate text-[0.8125rem] text-ink-3">
                {conv.lastMessage?.content ? formatters.truncate(conv.lastMessage.content, 60) : 'Start the conversation'}
              </p>
            </div>
            {conv.unreadCount > 0 && (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-[0.6875rem] font-bold text-on-brand tabular-nums">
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
