import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobCard from '../../components/jobs/JobCard';
import JobFilters from '../../components/jobs/JobFilters';
import Button from '../../components/ui/Button';
import RevealOnScroll from '../../components/motion/RevealOnScroll';
import { getJobs } from '../../services/jobService';
import { getExternalJobs } from '../../services/externalJobService';
import useDebounce from '../../hooks/useDebounce';
import Seo from '../../components/Seo';
import { Search, MapPin } from 'lucide-react';

const EMPTY_FILTERS = {
  jobType: '', category: '', experienceLevel: '', minSalary: '', maxSalary: '', remote: '',
};

const JobBoard = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keywords, setKeywords] = useState('');
  const [location, setLocation] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedKeywords = useDebounce(keywords, 400);
  const debouncedLocation = useDebounce(location, 400);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 12,
        ...(debouncedKeywords && { keywords: debouncedKeywords }),
        ...(debouncedLocation && { location: debouncedLocation }),
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
      };

      // Fetch internal platform jobs + aggregated external jobs in parallel.
      // Use allSettled so a failure on one source doesn't wipe the whole board.
      const [internal, external] = await Promise.allSettled([
        getJobs(params),
        getExternalJobs({ ...params, days: 60 }),
      ]);

      const internalJobs = internal.status === 'fulfilled' ? (internal.value.jobs || []) : [];
      const externalJobs = external.status === 'fulfilled' ? (external.value.jobs || []) : [];

      // Interleave so results from the two sources mix, then merge totals.
      const merged = [];
      const maxLen = Math.max(internalJobs.length, externalJobs.length);
      for (let i = 0; i < maxLen; i++) {
        if (internalJobs[i]) merged.push(internalJobs[i]);
        if (externalJobs[i]) merged.push(externalJobs[i]);
      }

      const internalTotal = internal.status === 'fulfilled'
        ? internal.value.pagination?.total || internalJobs.length
        : 0;
      const externalTotal = external.status === 'fulfilled'
        ? external.value.pagination?.total || externalJobs.length
        : 0;

      setJobs(merged);
      setPagination({
        page,
        limit: params.limit,
        total: internalTotal + externalTotal,
        totalPages: Math.max(1, Math.ceil((internalTotal + externalTotal) / params.limit)),
      });
    } catch {
      setError('Failed to load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedKeywords, debouncedLocation, filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  // Reset to page 1 when search/filters change
  useEffect(() => { setPage(1); }, [debouncedKeywords, debouncedLocation, filters]);

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setKeywords('');
    setLocation('');
  };

  return (
    <DashboardLayout>
      <Seo
        title="Job Board — Browse Jobs"
        description="Browse the latest job listings on Voraq. Search by keyword, location, job type, and more to find your next role."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search bar */}
        <div className="mb-8">
          <h1 className="text-3xl text-ink mb-4">Find your next role</h1>
          <div className="flex gap-3 flex-col sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
              <input
                type="text"
                placeholder="Job title, skills, or keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-hairline rounded-lg bg-white text-ink placeholder:text-ink/40 focus:outline-none focus:border-cobalt"
              />
            </div>
            <div className="relative sm:w-56">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-hairline rounded-lg bg-white text-ink placeholder:text-ink/40 focus:outline-none focus:border-cobalt"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-8 flex-col md:flex-row">
          {/* Sidebar filters */}
          <aside className="md:w-56 shrink-0">
            <JobFilters filters={filters} onChange={setFilters} onReset={resetFilters} />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {!loading && pagination && (
              <p className="text-sm text-ink/50 mb-4">
                {pagination.total} job{pagination.total !== 1 ? 's' : ''} found
              </p>
            )}

            {loading ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-hairline p-5 h-40 animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-16">
                <p className="text-ink/60 mb-4">{error}</p>
                <Button variant="secondary" onClick={fetchJobs}>Retry</Button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-2xl  text-ink/40 mb-2">No jobs found</p>
                <p className="text-sm text-ink/40 mb-4">Try different keywords or clear the filters.</p>
                <Button variant="secondary" onClick={resetFilters}>Clear filters</Button>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  {jobs.map((job, i) => (
                    <RevealOnScroll key={job._id || job.id} direction="up" delay={i * 0.04}>
                      <JobCard job={job} />
                    </RevealOnScroll>
                  ))}
                </div>

                {pagination && pagination.totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-10">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      ← Previous
                    </Button>
                    <span className=" text-sm text-ink/50">
                      {page} / {pagination.totalPages}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next →
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobBoard;
