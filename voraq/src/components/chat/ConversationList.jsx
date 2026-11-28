import { formatters } from '../../utils/formatters';
import Avatar from './Avatar';
import { displayName } from './chatUtils';

const ConversationList = ({ conversations = [], activeId, meId, loading = false, starting = false, onSelect }) => {
  const otherOf = (conv) =>
    conv?.participants?.find((p) => p._id?.toString && p._id.toString() !== meId) || conv?.other;

  return (
    <nav aria-label="Conversations" className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <p className="text-sm font-semibold text-ink">Conversations</p>
        {!loading && conversations.length > 0 && <span className="text-[0.8125rem] text-ink-3 tabular-nums">{conversations.length}</span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-3">
              <span className="skeleton size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="skeleton h-3 w-2/3" />
                <div className="skeleton h-3 w-full" />
              </div>
            </div>
          ))
        ) : conversations.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-ink-3">{starting ? 'Opening conversation…' : 'No conversations yet.'}</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {conversations.map((conv) => {
              const other = otherOf(conv);
              const isActive = conv.id === activeId;
              const unread = !!conv.unreadCount && !isActive;
              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(conv)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${isActive ? 'bg-sunken' : 'hover:bg-sunken/60'}`}
                  >
                    <Avatar user={other} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm text-ink ${unread ? 'font-semibold' : 'font-medium'}`}>{displayName(other)}</span>
                        {conv.lastMessageAt && <span className="shrink-0 text-xs text-ink-3">{formatters.relativeTime(conv.lastMessageAt)}</span>}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span className={`truncate text-[0.8125rem] ${unread ? 'font-medium text-ink' : 'text-ink-3'}`}>
                          {conv.lastMessage?.sender?._id === meId ? 'You: ' : ''}
                          {conv.lastMessage?.content || (conv.job ? `About ${conv.job.title}` : '')}
                        </span>
                        {unread && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-[0.6875rem] font-semibold text-on-brand tabular-nums">
                            <span className="sr-only">Unread: </span>{conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
};

export default ConversationList;
