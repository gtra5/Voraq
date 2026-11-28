// Standard content panel: a card with an optional header row (title,
// supporting line, and a trailing action such as a "View all" link).
const Panel = ({ title, description, action, children, className = '', bodyClassName = 'px-5 pb-5 sm:px-6 sm:pb-6', as: Tag = 'section' }) => (
  <Tag className={`card min-w-0 ${className}`}>
    {(title || action) && (
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6">
        <div className="min-w-0">
          {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
          {description && <p className="mt-0.5 text-sm text-ink-3">{description}</p>}
        </div>
        {action && <div className="shrink-0 pt-0.5 text-sm">{action}</div>}
      </div>
    )}
    <div className={bodyClassName}>{children}</div>
  </Tag>
);

export default Panel;
