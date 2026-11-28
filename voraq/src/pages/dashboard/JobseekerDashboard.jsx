import { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, AlertCircle, Search } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobListItem from '../../components/jobs/JobListItem';
import StatusTag from '../../components/ui/StatusTag';
import Section from '../../components/ui/Section';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { buttonClasses } from '../../components/ui/buttonStyles';
import ProfileAssembly from '../../components/dashboard/ProfileAssembly';
import ActivityFeed from '../../components/notifications/ActivityFeed';
import ConversationPreviewList from '../../components/chat/ConversationPreviewList';
import { getJobs } from '../../services/jobService';
import { getExternalJobs } from '../../services/externalJobService';
import { getMyApplications } from '../../services/applicationService';
import { getMyConversations } from '../../services/chatService';
import { useAuth } from '../../hooks/useAuth';
import { formatters } from '../../utils/formatters';
import { profileStrength } from '../../utils/profileStrength';

// The forward path of an application; each stage deep-links into My applications.
const STAGES = [
  { key: 'pending', label: 'In review', filter: 'active' },
  { key: 'reviewed', label: 'Reviewed', filter: 'active' },
  { key: 'shortlisted', label: 'Shortlisted', filter: 'active' },
  { key: 'interview', label: 'Interview', filter: 'interview' },
  { key: 'offer', label: 'Offer', filter: 'offer' },
];
const stageOf = (status) => (status === 'offered' || status === 'hired' ? 'offer' : status);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// One line on what needs attention, most urgent first.
const attentionLine = (c, total) => {
  if (!total) return 'Every application you send is tracked here, stage by stage.';
  if (c.offer) return `${plural(c.offer, 'offer')} on the table. Review and respond.`;
  if (c.interview) return `${plural(c.interview, 'interview')} in progress. Time to prepare.`;
  if (c.shortlisted) return `Shortlisted for ${plural(c.shortlisted, 'role')}. Employers are interested.`;
  const waiting = (c.pending || 0) + (c.reviewed || 0);
  if (waiting) return `${plural(waiting, 'application')} with employers right now.`;
  return 'No applications in progress. Your next role is out there.';
};

const JobseekerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const name = user?.firstName || user?.email?.split('@')[0] || 'there';
  const isJobseeker = user?.role !== 'employer';
  const profile = user?.profile || {};
  const professions = user?.professions || [];

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const todayLabel = formatters.date(now, { weekday: 'long', month: 'long', day: 'numeric', year: undefined });

  const { steps: strengthChecks, done: doneCount, percent: strength, missing } = profileStrength(user);

  const [applications, setApplications] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const [appsRes, convos] = await Promise.all([
        getMyApplications({ page: 1, limit: 100 }).catch(() => null),
        getMyConversations({ limit: 5 }).catch(() => []),
      ]);
      setApplications(appsRes?.applications || []);
      setConversations(convos || []);
    } finally { setSummaryLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(() => loadDashboard()); }, [loadDashboard]);

  const professionsKey = professions.join(',');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadJobs = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const params = { limit: 6, ...(professionsKey && { professions: professionsKey }) };
      const [internal, external] = await Promise.all([getJobs(params), getExternalJobs(params).catch(() => null)]);
      const seen = new Set();
      const merged = [...(internal.jobs || []), ...(external?.jobs || [])].filter((job) => {
        const key = job._id || `${job.source}:${job.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setJobs(merged.slice(0, 6));
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load jobs');
      setJobs([]);
    } finally { setLoading(false); }
  }, [professionsKey]);

  useEffect(() => { Promise.resolve().then(() => loadJobs()); }, [loadJobs]);

  const counts = applications.reduce((acc, a) => {
    const k = stageOf(a.status);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const closed = (counts.rejected || 0) + (counts.withdrawn || 0);
  const focusStage = counts.offer ? 'offer' : counts.interview ? 'interview' : null;
  const recentApps = applications.slice(0, 5);

  const [query, setQuery] = useState('');
  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs');
  };

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-6 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] leading-[1.1] tracking-[-0.035em] text-ink sm:text-[2.25rem]">
            {greeting}, {name}<span className="text-brand-ink">.</span>
          </h1>
          <p className="mt-3 text-[0.9375rem] text-ink-2">
            {todayLabel}
            {profile.headline && <span className="text-ink-3"> · Building toward {profile.headline}</span>}
          </p>
        </div>

        <form role="search" onSubmit={onSearch} className="relative w-full shrink-0 lg:w-[23rem]">
          <label htmlFor="dashboard-search" className="sr-only">Search jobs</label>
          <Search size={18} strokeWidth={1.9} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            id="dashboard-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roles or skills"
            className="field h-12 rounded-full pr-[6.5rem] pl-11"
          />
          <button type="submit" className={buttonClasses({ size: 'sm', className: 'absolute top-1.5 right-1.5' })}>Search</button>
        </form>
      </header>

      {/* Where you stand: applications and profile, fitted into one board. */}
      <div className="board lg:grid-cols-12">
        <section aria-labelledby="pipeline-title" className={`tile flex flex-col p-6 sm:p-8 ${isJobseeker ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="pipeline-title" className="text-[0.9375rem] font-semibold text-ink">Your applications</h2>
              {summaryLoading
                ? <div className="skeleton mt-2 h-4 w-56" aria-hidden="true" />
                : <p className="mt-1 text-sm text-ink-2">{attentionLine(counts, applications.length)}</p>}
            </div>
            <Link to="/dashboard/applications" className="link shrink-0 text-[0.8125rem]">View all <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>

          <ol className="mt-7 mb-7 grid sm:mt-9 sm:grid-cols-5 sm:gap-2">
            {STAGES.map((stage) => {
              const n = counts[stage.key] || 0;
              const focus = stage.key === focusStage;
              return (
                <li key={stage.key}>
                  <Link
                    to={`/dashboard/applications?filter=${stage.filter}`}
                    aria-label={`${stage.label}: ${n}`}
                    className={`group flex items-center justify-between gap-3 border-t py-3 transition-colors focus-visible:outline-offset-4 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-2 sm:border-t-2 sm:pt-4 sm:pb-1 ${
                      n ? 'border-line sm:border-brand' : 'border-line sm:border-line-strong'
                    } sm:hover:border-ink`}
                  >
                    <span className="text-[0.8125rem] text-ink-2 transition-colors group-hover:text-ink">{stage.label}</span>
                    {summaryLoading ? (
                      <span className="skeleton block h-7 w-8" aria-hidden="true" />
                    ) : (
                      <span className={`font-display text-[1.375rem] leading-none tabular-nums sm:text-[1.875rem] ${focus ? 'text-brand-ink' : n ? 'text-ink' : 'text-ink-3/50'}`}>{n}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>

          {!summaryLoading && (applications.length === 0 ? (
            <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-auto self-start pt-px' })}>
              Find your first role <ArrowRight aria-hidden="true" />
            </Link>
          ) : closed > 0 && (
            <p className="mt-auto pt-6 text-[0.8125rem] text-ink-3">
              {closed} closed <span aria-hidden="true">·</span>{' '}
              <Link to="/dashboard/applications?filter=rejected" className="underline-offset-4 hover:text-ink hover:underline">not successful or withdrawn</Link>
            </p>
          ))}
        </section>

        {isJobseeker && (
          <section
            aria-labelledby="profile-title"
            className="tile flex flex-col brand-piece p-6 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:p-8 lg:col-span-5 lg:flex"
          >
            <div className="sm:max-lg:row-span-2">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="profile-title" className="text-[0.9375rem] font-semibold">Your profile</h2>
                <p className="font-display text-[1.875rem] leading-none tracking-[-0.03em] text-[var(--piece-mark)] tabular-nums">
                  {strength}<span className="ml-0.5 text-base text-current/70">%</span>
                </p>
              </div>

              <ProfileAssembly done={doneCount} total={strengthChecks.length} className="mt-6 max-w-[21rem]" />
            </div>

            {missing.length > 0 ? (
              <ul className="mt-6 flex flex-col gap-2 text-sm text-current/85 sm:max-lg:mt-0">
                {missing.slice(0, 3).map((c) => (
                  <li key={c.key} className="flex items-center gap-2.5">
                    <span className="size-3 shrink-0 rounded-[3px] border border-dashed border-current/60" aria-hidden="true" />
                    {c.label}
                  </li>
                ))}
                {missing.length > 3 && <li className="pl-[1.375rem] text-current/65">and {missing.length - 3} more</li>}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-current/85 sm:max-lg:mt-0">Every piece is in place. Employers see your complete profile.</p>
            )}

            <div className="mt-auto pt-7 sm:max-lg:pt-5">
              <Link to="/profile/settings" className={buttonClasses({ variant: missing.length ? 'inverse' : 'ghost', size: 'sm', className: missing.length ? '' : '-ml-4 !text-current hover:!bg-current/12' })}>
                {missing.length ? 'Complete profile' : 'Review profile'} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:mt-14 lg:grid-cols-12">
        <Section
          className="lg:col-span-8"
          title={professionsKey ? 'Recommended for you' : 'Latest jobs'}
          description={professionsKey ? `Matched to ${professionsKey.split(',').slice(0, 3).join(', ')}` : 'Fresh openings from employers'}
          action={<Link to="/jobs" className="link">Browse all <ArrowRight size={14} aria-hidden="true" /></Link>}
        >
          {loading ? (
            <div className="flex flex-col gap-2 py-3" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}
            </div>
          ) : loadError ? (
            <EmptyState
              compact
              icon={AlertCircle}
              title="Couldn't load recommendations"
              description={loadError}
              action={<Button variant="secondary" size="sm" onClick={loadJobs}>Try again</Button>}
            />
          ) : jobs.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No recommended jobs yet"
              description="Broaden your professions or explore everything."
              action={<Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Explore all jobs <ArrowRight aria-hidden="true" /></Link>}
            />
          ) : (
            <div className="divide-y divide-line">
              {jobs.map((job) => <JobListItem key={job._id || `${job.source}:${job.id}`} job={job} compact />)}
            </div>
          )}
        </Section>

        <div className="grid content-start gap-12 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <Section
            className="md:col-span-2 lg:col-span-1"
            title="Recent applications"
            action={applications.length > 0 && <Link to="/dashboard/applications" className="link">View all <ArrowRight size={14} aria-hidden="true" /></Link>}
          >
            {summaryLoading ? (
              <div className="flex flex-col gap-2 py-3" aria-hidden="true">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-11" />)}
              </div>
            ) : recentApps.length === 0 ? (
              <p className="py-4 text-sm text-ink-3">Applications you send will appear here with their latest status.</p>
            ) : (
              <ul className="divide-y divide-line">
                {recentApps.map((app) => (
                  <li key={app.id}>
                    <Link to={app.job?._id ? `/jobs/${app.job._id}` : '/dashboard/applications'} className="row-link gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{app.job?.title || 'Application'}</p>
                        <p className="truncate text-[0.8125rem] text-ink-3">
                          {[app.job?.employer?.company?.name, app.appliedAt && formatters.relativeTime(app.appliedAt)].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <StatusTag plain status={app.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Activity">
            <ActivityFeed />
          </Section>

          <Section title="Messages" action={<Link to="/chat" className="link">Open <ArrowRight size={14} aria-hidden="true" /></Link>}>
            <ConversationPreviewList conversations={conversations} loading={summaryLoading} fallbackName="Employer" />
          </Section>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobseekerDashboard;
