const formatMessageTime = (iso) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

// `grouped` tightens the gap and squares the joining corner when consecutive
// messages come from the same sender, so a burst reads as one block.
const MessageBubble = ({ message, mine, grouped = false }) => (
  <div className={`flex ${mine ? 'justify-end' : 'justify-start'} ${grouped ? 'mt-1' : 'mt-3'}`}>
    <div
      className={`max-w-[80%] rounded-2xl px-3.5 py-2 sm:max-w-[68%] ${
        mine
          ? `bg-[var(--bubble)] text-[var(--on-bubble)] ${grouped ? 'rounded-tr-md' : ''} rounded-br-md`
          : `bg-surface text-ink ${grouped ? 'rounded-tl-md' : ''} rounded-bl-md`
      } ${message.sending ? 'opacity-70' : ''}`}
    >
      <p className="text-[0.9375rem] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p>
      <div className={`mt-1 text-right text-[0.6875rem] tabular-nums ${mine ? 'opacity-70' : 'text-ink-3'}`}>
        {formatMessageTime(message.createdAt)}
        {message.sending ? ' · sending' : ''}
        {message.failed && <span className={`font-semibold ${mine ? '' : 'text-danger'}`}> · failed to send</span>}
      </div>
    </div>
  </div>
);

export default MessageBubble;
