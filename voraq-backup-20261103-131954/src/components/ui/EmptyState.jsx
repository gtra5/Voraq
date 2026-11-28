const EmptyState = ({ icon: Icon, title, description, action, compact = false }) => (
  <div className={`flex flex-col items-center text-center ${compact ? 'px-4 py-8' : 'px-6 py-14'}`}>
    {Icon && (
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
        <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
      </span>
    )}
    <p className="text-base font-semibold text-ink">{title}</p>
    {description && <p className="mt-1.5 max-w-sm text-sm text-ink-2">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
