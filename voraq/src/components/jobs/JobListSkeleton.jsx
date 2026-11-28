// Loading placeholder that mirrors JobListItem's row (mark, title, meta,
// two description lines), so nothing jumps when real rows arrive.
const JobListSkeleton = ({ count = 6, label = 'Loading jobs' }) => (
  <div className="divide-y divide-line" role="status" aria-busy="true" aria-label={label}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex items-start gap-4 py-5" aria-hidden="true">
        <div className="skeleton size-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="skeleton h-4 w-2/5 rounded-full" />
          <div className="skeleton mt-2.5 h-3 w-1/3 rounded-full" />
          <div className="skeleton mt-3.5 h-3 w-4/5 rounded-full" />
          <div className="skeleton mt-2 h-3 w-3/5 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export default JobListSkeleton;
