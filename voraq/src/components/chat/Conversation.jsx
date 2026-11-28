import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SendHorizontal } from 'lucide-react';
import MessageBubble from './MessageBubble';
import Avatar from './Avatar';
import { displayName } from './chatUtils';
import ReportButton from '../report/ReportButton';

const Conversation = ({ conversation, me, messages = [], loading = false, typingUsers = [], onBack, onSend, onRetry, onDraftChange, bottomRef }) => {
  const [draft, setDraft] = useState('');
  const meId = me?.id;

  const other =
    conversation?.participants?.find((p) => p._id?.toString && p._id.toString() !== meId) ||
    conversation?.other;

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onDraftChange(null);
    onSend(text);
  };

  const typingPerson = typingUsers[0]?.user || typingUsers[0] || null;

  // Day separators ("Today", "Yesterday", "Mon, Oct 26") between messages.
  const dayLabel = (iso) => {
    const d = new Date(iso);
    const today = new Date();
    const diff = Math.round((new Date(today.toDateString()) - new Date(d.toDateString())) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  const senderId = (m) => m.sender?._id?.toString?.() || m.sender?._id;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-3 sm:px-5">
        <button type="button" onClick={onBack} aria-label="Back to conversations" className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-sunken hover:text-ink md:hidden">
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <Avatar user={other} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{displayName(other)}</p>
          {conversation.job?.title && (
            conversation.job._id
              ? <Link to={`/jobs/${conversation.job._id}`} className="block truncate text-xs text-ink-3 underline-offset-2 hover:text-ink hover:underline">About {conversation.job.title}</Link>
              : <p className="truncate text-xs text-ink-3">About {conversation.job.title}</p>
          )}
        </div>
        <ReportButton
          iconOnly
          className="ml-auto"
          reportedUser={{ id: other?._id || other?.id, name: displayName(other) }}
          conversationId={conversation.id}
          jobId={conversation.job?._id}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-sunken/50 px-3 pt-2 pb-5 sm:px-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`skeleton mt-3 h-11 w-2/5 rounded-2xl ${i % 2 ? 'self-end' : ''}`} />
          ))
        ) : messages.length === 0 ? (
          <p className="m-auto max-w-xs text-center text-sm text-ink-3">No messages yet. Say hello to {displayName(other).split(' ')[0]}.</p>
        ) : (
          messages.map((m, i) => {
            const prev = messages[i - 1];
            const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
            const grouped = !newDay && prev && senderId(prev) === senderId(m);
            return (
            <div key={m.id} className="flex flex-col">
              {newDay && (
                <p className="mt-4 mb-1 self-center text-[0.75rem] font-medium text-ink-3">{dayLabel(m.createdAt)}</p>
              )}
              <MessageBubble message={m} mine={senderId(m) === meId} grouped={grouped} />
              {m.failed && (
                <button
                  type="button"
                  onClick={() => onRetry?.(m)}
                  className="self-end text-[0.8125rem] font-medium text-danger hover:underline"
                >
                  Failed to send · Tap to retry
                </button>
              )}
            </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-line bg-surface px-3 pt-2 pb-3 sm:px-5">
        <p className="h-5 text-xs text-ink-3" aria-live="polite">{typingPerson ? `${displayName(typingPerson)} is typing…` : ''}</p>
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <label htmlFor="chat-draft" className="sr-only">Message</label>
          <textarea
            id="chat-draft"
            value={draft}
            onChange={(e) => { setDraft(e.target.value); onDraftChange(e.target.value); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
            rows={1}
            placeholder="Type a message…"
            className="field max-h-32 min-h-11 resize-none [field-sizing:content]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--action)] text-[var(--on-action)] transition-colors hover:bg-[var(--action-strong)] disabled:bg-sunken disabled:text-ink-3"
          >
            <SendHorizontal size={18} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Conversation;