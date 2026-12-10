// Shown for the split second while a page's code downloads.
const RouteFallback = () => (
  <div className="flex min-h-[60dvh] items-center justify-center" role="status" aria-label="Loading">
    <div className="size-8 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
  </div>
);

export default RouteFallback;
