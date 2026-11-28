// A single panel split into metric cells, rather than a row of look-alike cards.
const StatStrip = ({ items, loading = false }) => (
  <dl className="card grid grid-cols-2 overflow-hidden lg:grid-cols-4">
    {items.map(({ label, value, hint }, i) => (
      <div
        key={label}
        className={`flex flex-col gap-1 p-5 sm:p-6 ${i % 2 === 1 ? 'border-l border-line' : ''} ${i >= 2 ? 'border-t border-line lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
      >
        <dt className="text-sm font-medium text-ink-2">{label}</dt>
        <dd className="text-3xl font-semibold tracking-tight text-ink tabular-nums">
          {loading ? <span className="skeleton block h-8 w-12" aria-label="Loading" /> : value}
        </dd>
        {hint && <dd className="text-[0.8125rem] leading-snug text-ink-3">{hint}</dd>}
      </div>
    ))}
  </dl>
);

export default StatStrip;
