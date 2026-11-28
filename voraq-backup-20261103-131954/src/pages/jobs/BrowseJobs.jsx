import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  ChevronDown,
  SlidersHorizontal,
  X,
  Briefcase,
  Star,
  SearchX,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

import DashboardLayout from '../../components/layout/DashboardLayout';
import JobCard from '../../components/jobs/JobCard';
import JobGridSkeleton from '../../components/jobs/JobCardSkeleton';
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

  const [keywords, setKeywords] = useState('');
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

        const [internal, external] = await Promise.all([
          getJobs(params),
          getExternalJobs(params).catch(() => null),
        ]);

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

        /*
         * Once a successful request has completed, we know that the page
         * has been loaded at least once.
         */
        hasLoadedJobsRef.current = true;
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load jobs.'
        );

        if (!append) {
          setJobs([]);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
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
    Promise.resolve().then(() =>
      fetchSimilarProfessionJobs(
        keywords,
        location,
        filters,
        activeProfessions
      )
    );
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

  return (
    <DashboardLayout>
      <Seo
        title="Browse Jobs"
        description="Browse the latest job listings."
      />

      <PageHeader
        title={
          isForYou ? (
            <span className="inline-flex items-center gap-3">
              <Star
                size={24}
                className="text-brand"
                fill="currentColor"
                aria-hidden="true"
              />

              For you
            </span>
          ) : (
            'Browse jobs'
          )
        }
        description={
          isForYou
            ? 'Showing jobs matched to your professions.'
            : totalCount != null
            ? `${totalCount.toLocaleString()} jobs available`
            : 'Find your next role from active listings.'
        }
        actions={
          hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
            >
              <X aria-hidden="true" />
              Reset filters
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-5">
        {savedProfessions.length === 0 &&
          !bannerDismissed && (
            <Notice
              tone="info"
              action={
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() =>
                    setBannerDismissed(true)
                  }
                  className="-my-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full hover:bg-brand/10"
                >
                  <X
                    size={14}
                    aria-hidden="true"
                  />
                </button>
              }
            >
              Set your professions to see a
              personalised job feed —{' '}
              <Link
                to="/profile/settings"
                className="underline underline-offset-2 hover:no-underline"
              >
                update profile
              </Link>
              .
            </Notice>
          )}

        {/* SEARCH / FILTER BAR */}
        <div className="card p-2.5">
          <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,13rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,13rem)_minmax(0,14rem)_auto]">
            {/* SEARCH */}
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3"
                aria-hidden="true"
              />

              <label
                htmlFor="jobs-search"
                className="sr-only"
              >
                Search jobs
              </label>

              <input
                id="jobs-search"
                type="text"
                value={keywords}
                onChange={(e) =>
                  setKeywords(e.target.value)
                }
                placeholder="Job title, skills or keywords…"
                className="field border-transparent bg-sunken pr-10 pl-10 hover:border-transparent"
              />

              {keywords && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() =>
                    setKeywords('')
                  }
                  className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:bg-line hover:text-ink"
                >
                  <X
                    size={14}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            {/* LOCATION */}
            <div className="relative">
              <MapPin
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3"
                aria-hidden="true"
              />

              <label
                htmlFor="jobs-location"
                className="sr-only"
              >
                Location
              </label>

              <input
                id="jobs-location"
                type="text"
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
                placeholder="City or remote…"
                className="field border-transparent bg-sunken pr-10 pl-10 hover:border-transparent"
              />

              {location && (
                <button
                  type="button"
                  aria-label="Clear location"
                  onClick={() =>
                    setLocation('')
                  }
                  className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:bg-line hover:text-ink"
                >
                  <X
                    size={14}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            {/* PROFESSION */}
            {professionList.length > 0 && (
              <div className="relative">
                <Briefcase
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-ink-3"
                  aria-hidden="true"
                />

                <label
                  htmlFor="browse-profession"
                  className="sr-only"
                >
                  Profession
                </label>

                <select
                  id="browse-profession"
                  value={deriveProfValue()}
                  onChange={handleProfChange}
                  className="field border-transparent bg-sunken pl-10 hover:border-transparent"
                >
                  <option value="">
                    All professions
                  </option>

                  {savedProfessions.length >
                    0 && (
                    <option value="__foryou__">
                      ★ For You
                    </option>
                  )}

                  {professionList.map(
                    ({ name, count }) => (
                      <option
                        key={name}
                        value={name}
                      >
                        {name}
                        {count > 0
                          ? ` (${count})`
                          : ''}
                      </option>
                    )
                  )}
                </select>
              </div>
            )}

            {/* ADVANCED FILTER BUTTON */}
            <Button
              variant={
                showAdvanced ||
                advancedCount > 0
                  ? 'secondary'
                  : 'ghost'
              }
              onClick={() =>
                setShowAdvanced((v) => !v)
              }
              aria-expanded={showAdvanced}
              aria-controls="advanced-filters"
              className="h-11 !rounded-[0.875rem] md:col-span-2 lg:col-span-1"
            >
              <SlidersHorizontal aria-hidden="true" />

              Filters

              {advancedCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[0.6875rem] font-bold text-on-brand tabular-nums">
                  {advancedCount}
                </span>
              )}

              <ChevronDown
                aria-hidden="true"
                className={`transition-transform duration-200 ${
                  showAdvanced
                    ? 'rotate-180'
                    : ''
                }`}
              />
            </Button>
          </div>

          {/* ADVANCED FILTERS */}
          {showAdvanced && (
            <div
              id="advanced-filters"
              className="mt-2.5 border-t border-line px-2 pt-4 pb-2"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {/* JOB TYPE */}
                <div>
                  <label
                    htmlFor="f-jobType"
                    className="field-label"
                  >
                    Job type
                  </label>

                  <select
                    id="f-jobType"
                    value={filters.jobType}
                    onChange={setFilter(
                      'jobType'
                    )}
                    className="field"
                  >
                    <option value="">
                      All types
                    </option>

                    {JOB_TYPES.map((t) => (
                      <option
                        key={t}
                        value={t}
                      >
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CATEGORY */}
                <div>
                  <label
                    htmlFor="f-category"
                    className="field-label"
                  >
                    Category
                  </label>

                  <select
                    id="f-category"
                    value={filters.category}
                    onChange={setFilter(
                      'category'
                    )}
                    className="field"
                  >
                    <option value="">
                      All categories
                    </option>

                    {categories.map((c) => (
                      <option
                        key={c}
                        value={c}
                      >
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* EXPERIENCE */}
                <div>
                  <label
                    htmlFor="f-exp"
                    className="field-label"
                  >
                    Experience
                  </label>

                  <select
                    id="f-exp"
                    value={
                      filters.experienceLevel
                    }
                    onChange={setFilter(
                      'experienceLevel'
                    )}
                    className="field"
                  >
                    <option value="">
                      Any level
                    </option>

                    {EXPERIENCE.map((e) => (
                      <option
                        key={e}
                        value={e}
                      >
                        {e}
                      </option>
                    ))}
                  </select>
                </div>

                {/* MIN SALARY */}
                <div>
                  <label
                    htmlFor="f-min"
                    className="field-label"
                  >
                    Min salary
                  </label>

                  <select
                    id="f-min"
                    value={filters.minSalary}
                    onChange={setFilter(
                      'minSalary'
                    )}
                    className="field"
                  >
                    <option value="">
                      No min
                    </option>

                    {SALARY_STEPS.filter(
                      (n) => n > 0
                    ).map((n) => (
                      <option
                        key={n}
                        value={n}
                      >
                        {fmt$(n)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* MAX SALARY */}
                <div>
                  <label
                    htmlFor="f-max"
                    className="field-label"
                  >
                    Max salary
                  </label>

                  <select
                    id="f-max"
                    value={filters.maxSalary}
                    onChange={setFilter(
                      'maxSalary'
                    )}
                    className="field"
                  >
                    <option value="">
                      No max
                    </option>

                    {SALARY_STEPS.filter(
                      (n) => n > 0
                    ).map((n) => (
                      <option
                        key={n}
                        value={n}
                      >
                        {fmt$(n)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {/* REMOTE */}
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    className="size-4 rounded"
                    checked={
                      filters.remote ===
                      'true'
                    }
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        remote:
                          e.target.checked
                            ? 'true'
                            : '',
                      }))
                    }
                  />

                  Remote / Hybrid only
                </label>

                {/* CLEAR ADVANCED */}
                {advancedCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setFilters(
                        EMPTY_FILTERS
                      )
                    }
                    className="link text-sm"
                  >
                    Clear advanced filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* MAIN JOB RESULTS */}
        {loading ? (
          <JobGridSkeleton count={6} />
        ) : error ? (
          <div className="card">
            <EmptyState
              icon={AlertCircle}
              title="Couldn't load jobs"
              description={error}
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    fetchJobs(
                      1,
                      keywords,
                      location,
                      filters,
                      activeProfessions
                    )
                  }
                >
                  Try again
                </Button>
              }
            />
          </div>
        ) : jobs.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={SearchX}
              title="No jobs found"
              description={
                Array.isArray(
                  activeProfessions
                ) &&
                activeProfessions.length >
                  0
                  ? `No active listings in "${activeProfessions.join(
                      ', '
                    )}" right now.`
                  : 'Try different keywords or remove some filters.'
              }
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={resetFilters}
                >
                  Clear all filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard
                key={
                  job._id ||
                  `${job.source}:${job.id}`
                }
                job={job}
              />
            ))}
          </div>
        )}

        {/* LOADING MORE */}
        {loadingMore && (
          <JobGridSkeleton count={3} label="Loading more jobs" />
        )}

        {/* INFINITE SCROLL SENTINEL */}
        {!loading &&
          !error && (
            <div
              ref={sentinelRef}
              className="py-4 text-center"
            >
              {!hasMore &&
                jobs.length > 0 && (
                  <p className="text-sm text-ink-3">
                    You've seen all available
                    jobs.
                  </p>
                )}
            </div>
          )}

        {/* SIMILAR JOBS */}
        {!loading &&
          Array.isArray(
            activeProfessions
          ) &&
          activeProfessions.length > 0 &&
          (similarProfJobs.length > 0 ||
            similarProfLoading) && (
            <section className="border-t border-line pt-6">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles
                  size={18}
                  className="text-brand"
                  aria-hidden="true"
                />

                <h2 className="text-base font-semibold text-ink">
                  Similar jobs you may also
                  qualify for
                </h2>
              </div>

              <p className="-mt-3 mb-4 text-sm text-ink-3">
                Outside{' '}
                {activeProfessions.length ===
                1
                  ? `"${activeProfessions[0]}"`
                  : 'your selected professions'}
                , but a strong match for your
                skills and title.
              </p>

              {similarProfLoading ? (
                <JobGridSkeleton count={3} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {similarProfJobs.map(
                    ({ job, score }) => (
                      <div
                        key={
                          job._id ||
                          `${job.source}:${job.id}`
                        }
                        className="relative"
                      >
                        <span className="absolute top-3 right-3 z-10 rounded-full bg-brand px-2.5 py-1 text-[0.6875rem] font-bold text-on-brand tabular-nums shadow-sm">
                          {score}% match
                        </span>

                        <JobCard job={job} />
                      </div>
                    )
                  )}
                </div>
              )}
            </section>
          )}
      </div>
    </DashboardLayout>
  );
};

export default BrowseJobs;