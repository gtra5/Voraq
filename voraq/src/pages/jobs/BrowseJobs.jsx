import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  X,
  Briefcase,
  SearchX,
  AlertCircle,
} from 'lucide-react';

import DashboardLayout from '../../components/layout/DashboardLayout';
import JobListItem from '../../components/jobs/JobListItem';
import JobListSkeleton from '../../components/jobs/JobListSkeleton';
import Section from '../../components/ui/Section';
import Button from '../../components/ui/Button';
import Seo from '../../components/Seo';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import Notice from '../../components/ui/Notice';

import {
  getJobs,
  getCategories,
  getProfessions,
} from '../../services/jobService';

import { getExternalJobs } from '../../services/externalJobService';
import { useAuth } from '../../hooks/useAuth';
import { computeMatchScore } from '../../utils/matching';

const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
  'Hybrid',
];

const EXPERIENCE = [
  'Entry Level',
  'Intermediate',
  'Expert',
  'Director',
];

const SALARY_STEPS = [
  0,
  10000,
  20000,
  30000,
  40000,
  50000,
  60000,
  70000,
  80000,
  90000,
  100000,
  120000,
  140000,
  160000,
  180000,
  200000,
  250000,
  300000,
  400000,
  500000,
];

const fmt$ = (n) => `$${n.toLocaleString('en-US')}`;

const EMPTY_FILTERS = {
  jobType: '',
  category: '',
  experienceLevel: '',
  minSalary: '',
  maxSalary: '',
  remote: '',
};

// A job outside the user's selected profession(s) needs at least this much
// skill/title overlap to be worth surfacing as "similar".
const SIMILAR_MATCH_THRESHOLD = 50;

const SIMILAR_JOBS_LIMIT = 6;

const BrowseJobs = () => {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  const [searchParams] = useSearchParams();
  // The dashboard search shortcut hands its query over as ?q=.
  const [keywords, setKeywords] = useState(() => searchParams.get('q') || '');
  const [location, setLocation] = useState('');

  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [categories, setCategories] = useState([]);
  const [professionList, setProfessionList] = useState([]);

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);

  const [similarProfJobs, setSimilarProfJobs] = useState([]);
  const [similarProfLoading, setSimilarProfLoading] = useState(false);

  const sentinelRef = useRef(null);
  const keywordTimerRef = useRef(null);

  /*
   * Prevents the keyword effect from firing on the initial render.
   *
   * Without this, keywords starts as "", so the keyword effect schedules
   * another fetch 350ms after the main initial-fetch effect.
   */
  const isFirstKeywordRender = useRef(true);

  /*
   * Tracks whether the first jobs request has already started.
   *
   * This prevents a later search/filter request from replacing the entire
   * job grid with the initial skeleton UI.
   */
  const hasLoadedJobsRef = useRef(false);
  // Counts job requests so a slow, older request can never overwrite the results of a newer search.
  const requestIdRef = useRef(0);

  const savedProfessions = user?.professions || [];

  const [activeProfessions, setActiveProfessions] = useState(() =>
    savedProfessions.length > 0 ? [...savedProfessions] : null
  );

  const isForYou =
    savedProfessions.length > 0 &&
    Array.isArray(activeProfessions) &&
    activeProfessions.length === savedProfessions.length &&
    savedProfessions.every((p) => activeProfessions.includes(p));

  /*
   * Load categories and professions once.
   */
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});

    getProfessions()
      .then(setProfessionList)
      .catch(() => {});
  }, []);

  /*
   * Keep active professions in sync if the authenticated user's profile
   * finishes loading after BrowseJobs initially renders.
   */
  useEffect(() => {
    const professions = user?.professions || [];

    setActiveProfessions((current) => {
      if (current !== null) {
        return current;
      }

      return professions.length > 0 ? [...professions] : null;
    });
  }, [user?.professions]);

  const buildParams = (p, kw, loc, flt, prof) => ({
    page: p,
    limit: 15,

    ...(kw && {
      keywords: kw,
    }),

    ...(loc && {
      location: loc,
    }),

    ...(flt.jobType && {
      jobType: flt.jobType,
    }),

    ...(flt.category && {
      category: flt.category,
    }),

    ...(flt.experienceLevel && {
      experienceLevel: flt.experienceLevel,
    }),

    ...(flt.minSalary && {
      minSalary: flt.minSalary,
    }),

    ...(flt.maxSalary && {
      maxSalary: flt.maxSalary,
    }),

    ...(flt.remote && {
      remote: flt.remote,
    }),

    ...(Array.isArray(prof) &&
      prof.length > 0 && {
        professions: prof.join(','),
      }),
  });

  /*
   * Fetch jobs.
   */
  const fetchJobs = useCallback(
    async (
      p,
      kw,
      loc,
      flt,
      prof,
      { append = false } = {}
    ) => {
      const requestId = ++requestIdRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        /*
         * Only show the full skeleton on the very first load.
         *
         * Previously every search/filter operation called setLoading(true),
         * which removed the current jobs from the screen and caused a visible
         * flicker.
         */
        if (!hasLoadedJobsRef.current) {
          setLoading(true);
        }
      }

      setError('');

      try {
        const params = buildParams(
          p,
          kw,
          loc,
          flt,
          prof
        );

        const internalRequest = getJobs(params);
        const externalRequest = getExternalJobs(params).catch(() => null);

        /*
         * Puts the results on screen. It runs twice: first with only the
         * platform's own jobs, then again once the outside job sources answer.
         */
        const showJobs = (internal, external) => {
          const seen = new Set();

          const pageJobs = [
            ...(internal.jobs || []),
            ...(external?.jobs || []),
          ].filter((job) => {
            const key =
              job._id ||
              `${job.source}:${job.id}`;

            if (seen.has(key)) {
              return false;
            }

            seen.add(key);

            return true;
          });

          const totalPages = Math.max(
            internal.pagination?.totalPages || 0,
            external?.pagination?.totalPages || 0
          );

          const internalTotal =
            internal.pagination?.total ?? null;

          setTotalCount(
            internalTotal !== null
              ? (internal.pagination.total || 0) +
                  (external?.pagination?.total || 0)
              : null
          );

          setJobs((prev) => {
            const acc = new Set(
              prev.map(
                (j) =>
                  j._id ||
                  `${j.source}:${j.id}`
              )
            );

            return [
              ...(append ? prev : []),
              ...pageJobs.filter((job) => {
                const key =
                  job._id ||
                  `${job.source}:${job.id}`;

                if (acc.has(key)) {
                  return false;
                }

                acc.add(key);

                return true;
              }),
            ];
          });

          setHasMore(p < totalPages);
        };

        /*
         * The platform's own jobs arrive in a fraction of a second. The outside
         * sources can take several seconds (each has an 8 second limit, and
         * nothing is stored yet right after a restart). Waiting for both made
         * the whole page wait for the slowest source, so show our own jobs
         * immediately and add the outside ones when they arrive.
         */
        const internal = await internalRequest;
        if (requestId !== requestIdRef.current) return; // a newer search replaced this one

        showJobs(internal, null);
        hasLoadedJobsRef.current = true;
        setLoading(false);
        setLoadingMore(false);

        const external = await externalRequest;
        if (requestId !== requestIdRef.current) return;

        if (external?.jobs?.length) {
          showJobs(internal, external);
        }
      } catch (err) {
        if (requestId !== requestIdRef.current) return;

        setError(
          err.response?.data?.message ||
            'Failed to load jobs.'
        );

        if (!append) {
          setJobs([]);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  /*
   * Initial jobs fetch + filter/profession/location changes.
   */
  useEffect(() => {
    Promise.resolve().then(() => {
      setPage(1);

      fetchJobs(
        1,
        keywords,
        location,
        filters,
        activeProfessions
      );
    });
  }, [
    location,
    filters,
    activeProfessions,
    fetchJobs,
  ]);

  /*
   * Similar jobs outside the selected profession.
   */
  const fetchSimilarProfessionJobs = useCallback(
    async (kw, loc, flt, prof) => {
      if (
        user?.role !== 'jobseeker' ||
        !Array.isArray(prof) ||
        prof.length === 0
      ) {
        setSimilarProfJobs([]);
        return;
      }

      setSimilarProfLoading(true);

      try {
        /*
         * Deliberately do not pass professions here.
         * This gives us a broader pool to find potentially suitable jobs.
         */
        const params = buildParams(
          1,
          kw,
          loc,
          flt,
          null
        );

        params.limit = 40;

        const [internal, external] =
          await Promise.all([
            getJobs(params).catch(() => ({
              jobs: [],
            })),

            getExternalJobs(params).catch(() => ({
              jobs: [],
            })),
          ]);

        const candidates = [
          ...(internal.jobs || []),
          ...(external?.jobs || []),
        ];

        const scored = candidates
          .filter(
            (job) =>
              !job.profession ||
              !prof.includes(job.profession)
          )
          .map((job) => ({
            job,
            score: computeMatchScore(
              job,
              user
            ),
          }))
          .filter(
            ({ score }) =>
              score !== null &&
              score >= SIMILAR_MATCH_THRESHOLD
          )
          .sort(
            (a, b) =>
              b.score - a.score
          )
          .slice(0, SIMILAR_JOBS_LIMIT);

        setSimilarProfJobs(scored);
      } catch {
        setSimilarProfJobs([]);
      } finally {
        setSimilarProfLoading(false);
      }
    },
    [user]
  );

  /*
   * Refresh similar jobs when filters/location/profession changes.
   */
  useEffect(() => {
    // Give the main job list the server first: this extra section makes its own
    // request to every outside job source, and the two competed on a small server.
    const timer = setTimeout(() => {
      fetchSimilarProfessionJobs(
        keywords,
        location,
        filters,
        activeProfessions
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, [
    location,
    filters,
    activeProfessions,
    fetchSimilarProfessionJobs,
  ]);

  /*
   * Keyword search.
   *
   * IMPORTANT:
   * Skip the first render. The main fetch effect already handles
   * the initial jobs request.
   */
  useEffect(() => {
    if (isFirstKeywordRender.current) {
      isFirstKeywordRender.current = false;
      return;
    }

    clearTimeout(keywordTimerRef.current);

    keywordTimerRef.current = setTimeout(() => {
      setPage(1);

      fetchJobs(
        1,
        keywords,
        location,
        filters,
        activeProfessions
      );

      fetchSimilarProfessionJobs(
        keywords,
        location,
        filters,
        activeProfessions
      );
    }, 350);

    return () => {
      clearTimeout(keywordTimerRef.current);
    };
  }, [keywords]);

  /*
   * Infinite scrolling.
   */
  useEffect(() => {
    if (page <= 1) {
      return;
    }

    Promise.resolve().then(() =>
      fetchJobs(
        page,
        keywords,
        location,
        filters,
        activeProfessions,
        {
          append: true,
        }
      )
    );
  }, [page]);

  /*
   * IntersectionObserver for infinite scrolling.
   */
  useEffect(() => {
    const el = sentinelRef.current;

    if (
      !el ||
      loading ||
      loadingMore ||
      !hasMore
    ) {
      return;
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setPage((p) => p + 1);
          }
        },
        {
          rootMargin: '300px',
        }
      );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [
    loading,
    loadingMore,
    hasMore,
  ]);

  /*
   * Advanced filter helper.
   */
  const setFilter = (key) => (e) => {
    setFilters((f) => ({
      ...f,
      [key]: e.target.value,
    }));
  };

  /*
   * Reset everything.
   */
  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setKeywords('');
    setLocation('');

    setActiveProfessions(
      savedProfessions.length > 0
        ? [...savedProfessions]
        : null
    );

    setPage(1);
  };

  const hasActiveFilters =
    Object.values(filters).some(Boolean) ||
    keywords ||
    location ||
    (Array.isArray(activeProfessions) &&
      activeProfessions.length > 0 &&
      !isForYou);

  /*
   * Determine the value displayed in the profession select.
   */
  const deriveProfValue = () => {
    if (!Array.isArray(activeProfessions)) {
      return '';
    }

    const isForYouVal =
      savedProfessions.length > 0 &&
      activeProfessions.length ===
        savedProfessions.length &&
      savedProfessions.every((p) =>
        activeProfessions.includes(p)
      );

    if (isForYouVal) {
      return '__foryou__';
    }

    if (activeProfessions.length === 1) {
      return activeProfessions[0];
    }

    return '';
  };

  /*
   * Profession selection.
   */
  const handleProfChange = (e) => {
    const v = e.target.value;

    if (v === '') {
      setActiveProfessions(null);
    } else if (v === '__foryou__') {
      setActiveProfessions([
        ...savedProfessions,
      ]);
    } else {
      setActiveProfessions([v]);
    }
  };

  const advancedCount =
    Object.values(filters).filter(Boolean)
      .length;

  const searchTile = 'tile flex items-center gap-2.5 px-4 transition-shadow focus-within:shadow-[inset_0_0_0_2px_var(--brand)]';
  const bareField = 'h-12 w-full min-w-0 bg-transparent text-[0.9375rem] text-ink outline-none placeholder:text-ink-3';
  const clearBtn = 'flex size-7 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink';

  const professionFilterLabel =
    Array.isArray(activeProfessions) && activeProfessions.length > 0 && !isForYou
      ? activeProfessions.join(', ')
      : null;

  return (
    <DashboardLayout>
      <Seo
        title="Browse Jobs"
        description="Browse the latest job listings."
      />

      <PageHeader
        title={isForYou ? 'Jobs for you' : 'Browse jobs'}
        description={
          isForYou
            ? `Matched to ${savedProfessions.slice(0, 3).join(', ')}.`
            : 'Find your next role across every field.'
        }
        actions={
          hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X aria-hidden="true" />
              Reset filters
            </Button>
          )
        }
      />

      {savedProfessions.length === 0 && !bannerDismissed && (
        <Notice
          tone="info"
          className="mb-6"
          action={
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setBannerDismissed(true)}
              className="-my-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full hover:bg-brand/10"
            >
              <X size={14} aria-hidden="true" />
            </button>
          }
        >
          Choose your professions to get a personalised feed.{' '}
          <Link to="/profile/settings" className="underline underline-offset-2 hover:no-underline">Update profile</Link>
        </Notice>
      )}

      {/* Search, assembled from fitted pieces like the dashboard board. */}
      <div role="search" aria-label="Search jobs" className="board md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className={searchTile}>
          <Search size={18} strokeWidth={1.9} className="shrink-0 text-ink-3" aria-hidden="true" />
          <label htmlFor="jobs-search" className="sr-only">Search jobs</label>
          <input
            id="jobs-search"
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Job title, skill or keyword"
            className={bareField}
          />
          {keywords && (
            <button type="button" aria-label="Clear search" onClick={() => setKeywords('')} className={clearBtn}>
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={searchTile}>
          <MapPin size={18} strokeWidth={1.9} className="shrink-0 text-ink-3" aria-hidden="true" />
          <label htmlFor="jobs-location" className="sr-only">Location</label>
          <input
            id="jobs-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or remote"
            className={bareField}
          />
          {location && (
            <button type="button" aria-label="Clear location" onClick={() => setLocation('')} className={clearBtn}>
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        {professionList.length > 0 && (
          <div className={`${searchTile} pr-2`}>
            <Briefcase size={18} strokeWidth={1.9} className="shrink-0 text-ink-3" aria-hidden="true" />
            <label htmlFor="browse-profession" className="sr-only">Profession</label>
            <select
              id="browse-profession"
              value={deriveProfValue()}
              onChange={handleProfChange}
              className={`${bareField} cursor-pointer appearance-none bg-[image:var(--chevron)] bg-[position:right_0.5rem_center] bg-no-repeat pr-8`}
            >
              <option value="">All professions</option>
              {savedProfessions.length > 0 && <option value="__foryou__">For you</option>}
              {professionList.map(({ name, count }) => (
                <option key={name} value={name}>
                  {name}{count > 0 ? ` (${count})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          aria-controls="advanced-filters"
          className={`tile flex h-12 items-center justify-center gap-2 px-5 text-[0.9375rem] font-semibold transition-colors md:col-span-2 lg:col-span-1 lg:h-auto ${
            showAdvanced || advancedCount > 0 ? 'bg-ink text-paper' : 'text-ink hover:bg-sunken'
          }`}
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          Filters
          {advancedCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[0.6875rem] font-bold text-on-brand tabular-nums">
              {advancedCount}
            </span>
          )}
        </button>
      </div>

      {showAdvanced && (
        <div id="advanced-filters" className="mt-1 border-b border-line-strong px-0.5 pt-6 pb-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="f-jobType" className="field-label">Job type</label>
              <select id="f-jobType" value={filters.jobType} onChange={setFilter('jobType')} className="field">
                <option value="">All types</option>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-category" className="field-label">Category</label>
              <select id="f-category" value={filters.category} onChange={setFilter('category')} className="field">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-exp" className="field-label">Experience</label>
              <select id="f-exp" value={filters.experienceLevel} onChange={setFilter('experienceLevel')} className="field">
                <option value="">Any level</option>
                {EXPERIENCE.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-min" className="field-label">Min salary</label>
              <select id="f-min" value={filters.minSalary} onChange={setFilter('minSalary')} className="field">
                <option value="">No minimum</option>
                {SALARY_STEPS.filter((n) => n > 0).map((n) => <option key={n} value={n}>{fmt$(n)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-max" className="field-label">Max salary</label>
              <select id="f-max" value={filters.maxSalary} onChange={setFilter('maxSalary')} className="field">
                <option value="">No maximum</option>
                {SALARY_STEPS.filter((n) => n > 0).map((n) => <option key={n} value={n}>{fmt$(n)}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                className="size-4 rounded"
                checked={filters.remote === 'true'}
                onChange={(e) => setFilters((f) => ({ ...f, remote: e.target.checked ? 'true' : '' }))}
              />
              Remote or hybrid only
            </label>
            {advancedCount > 0 && (
              <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="link text-sm">
                Clear these filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* RESULTS */}
      <section aria-labelledby="results-title" className="mt-10">
        <header className="flex items-end justify-between gap-4 border-b border-line-strong pb-3">
          <h2 id="results-title" className="text-[0.9375rem] font-semibold text-ink" aria-live="polite">
            {loading
              ? 'Finding jobs…'
              : totalCount != null
              ? `${totalCount.toLocaleString()} job${totalCount === 1 ? '' : 's'}`
              : `${jobs.length} job${jobs.length === 1 ? '' : 's'}`}
            {professionFilterLabel && <span className="font-normal text-ink-3"> in {professionFilterLabel}</span>}
          </h2>
          {isForYou && <p className="hidden text-[0.8125rem] text-ink-3 sm:block">Matched to your professions</p>}
        </header>

        {loading ? (
          <JobListSkeleton count={6} />
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Couldn't load jobs"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={() => fetchJobs(1, keywords, location, filters, activeProfessions)}>
                Try again
              </Button>
            }
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No jobs match yet"
            description={
              Array.isArray(activeProfessions) && activeProfessions.length > 0
                ? `No active listings in ${activeProfessions.join(', ')} right now. Widen your search or try another field.`
                : 'Try a broader keyword, another city, or fewer filters.'
            }
            action={<Button variant="secondary" size="sm" onClick={resetFilters}>Clear all filters</Button>}
          />
        ) : (
          <div className="divide-y divide-line">
            {jobs.map((job) => (
              <JobListItem key={job._id || `${job.source}:${job.id}`} job={job} />
            ))}
          </div>
        )}

        {loadingMore && <JobListSkeleton count={3} label="Loading more jobs" />}

        {!loading && !error && (
          <div ref={sentinelRef} className="py-6 text-center">
            {!hasMore && jobs.length > 0 && (
              <p className="text-[0.8125rem] text-ink-3">That’s every open role for this search.</p>
            )}
          </div>
        )}
      </section>

      {!loading && Array.isArray(activeProfessions) && activeProfessions.length > 0 && (similarProfJobs.length > 0 || similarProfLoading) && (
        <Section
          className="mt-8"
          title="You may also qualify for"
          description={`Outside ${activeProfessions.length === 1 ? activeProfessions[0] : 'your selected professions'}, but a strong match for your skills and title.`}
        >
          {similarProfLoading ? (
            <JobListSkeleton count={3} />
          ) : (
            <div className="divide-y divide-line">
              {similarProfJobs.map(({ job, score }) => (
                <JobListItem key={job._id || `${job.source}:${job.id}`} job={job} match={score} />
              ))}
            </div>
          )}
        </Section>
      )}
    </DashboardLayout>
  );
};

export default BrowseJobs;