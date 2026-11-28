const formatMessageTime = (iso) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

const MessageBubble = ({ message, mine }) => (
  <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
    <div
      className={`max-w-[80%] rounded-2xl px-3.5 py-2 sm:max-w-[70%] ${
        mine ? 'rounded-br-md bg-brand text-on-brand' : 'rounded-bl-md border border-line bg-surface text-ink'
      } ${message.sending ? 'opacity-70' : ''}`}
    >
      <p className="text-[0.9375rem] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p>
      <div className={`mt-1 text-right text-[0.6875rem] tabular-nums ${mine ? 'text-white/75' : 'text-ink-3'}`}>
        {formatMessageTime(message.createdAt)}
        {message.sending ? ' · sending' : ''}
        {message.failed && <span className={`font-semibold ${mine ? 'text-white' : 'text-danger'}`}> · failed to send</span>}
      </div>
    </div>
  </div>
);

export default MessageBubble;
