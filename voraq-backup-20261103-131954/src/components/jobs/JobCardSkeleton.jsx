// Loading placeholder that mirrors JobCard's real layout (same card shell,
// logo tile, text lines, chips and footer), so nothing jumps when the real
// cards replace it.
const Line = ({ className = '' }) => <div className={`skeleton h-3 rounded-full ${className}`} />;

export const JobCardSkeleton = () => (
  <div className="card flex h-full flex-col p-5" aria-hidden="true">
    <div className="flex items-start gap-3">
      <div className="skeleton size-11 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 pt-0.5">
        <Line className="w-1/3" />
        <div className="skeleton mt-2.5 h-4 w-4/5 rounded-full" />
      </div>
    </div>

    <div className="mt-4 flex flex-col gap-2">
      <Line className="w-full" />
      <Line className="w-2/3" />
    </div>

    <div className="mt-4 flex flex-wrap gap-1.5">
      <div className="skeleton h-6 w-24 rounded-full" />
      <div className="skeleton h-6 w-16 rounded-full" />
      <div className="skeleton h-6 w-20 rounded-full" />
    </div>

    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
      <Line className="w-28" />
      <Line className="w-12" />
    </div>
  </div>
);

// A grid of placeholders using the same columns as the real job grid.
const JobGridSkeleton = ({ count = 6, label = 'Loading jobs' }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-busy="true" aria-label={label}>
    {Array.from({ length: count }).map((_, i) => (
      <JobCardSkeleton key={i} />
    ))}
  </div>
);

export default JobGridSkeleton;
