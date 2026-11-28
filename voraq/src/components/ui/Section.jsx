import { useId } from 'react';

// Open dashboard section: a ruled header sitting straight on the page, no card.
// Rows inside use `.row-link` so hover lifts them onto a surface.
const Section = ({ title, count, description, action, children, className = '' }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`min-w-0 ${className}`}>
      <header className="mb-1 flex items-end justify-between gap-4 border-b border-line-strong pb-3">
        <div className="min-w-0">
          <h2 id={id} className="text-[0.9375rem] font-semibold text-ink">
            {title}
            {count != null && <span className="ml-2 font-normal text-ink-3 tabular-nums">{count}</span>}
          </h2>
          {description && <p className="mt-0.5 truncate text-[0.8125rem] text-ink-3">{description}</p>}
        </div>
        {action && <div className="shrink-0 text-[0.8125rem]">{action}</div>}
      </header>
      {children}
    </section>
  );
};

export default Section;
