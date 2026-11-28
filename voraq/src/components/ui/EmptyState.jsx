// Empty, error and "nothing here yet" states. The icon sits in a dashed
// slot, the homepage's mark for a piece that hasn't arrived yet.
const EmptyState = ({ icon: Icon, title, description, action, compact = false }) => (
  <div className={`flex flex-col items-center text-center ${compact ? 'px-4 py-8' : 'px-6 py-14'}`}>
    {Icon && (
      <span className="mb-4 flex size-14 items-center justify-center rounded-xl border-[1.5px] border-dashed border-line-strong text-ink-3">
        <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
    )}
    <p className="text-base font-semibold text-ink">{title}</p>
    {description && <p className="mt-1.5 max-w-sm text-sm text-ink-2">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
