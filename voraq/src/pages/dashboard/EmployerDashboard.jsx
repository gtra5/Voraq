import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Plus, UserPlus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusTag from '../../components/ui/StatusTag';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Section from '../../components/ui/Section';
import EmptyState from '../../components/ui/EmptyState';
import { buttonClasses } from '../../components/ui/buttonStyles';
import Avatar from '../../components/chat/Avatar';
import ActivityFeed from '../../components/notifications/ActivityFeed';
import ConversationPreviewList from '../../components/chat/ConversationPreviewList';
import { getMyJobs } from '../../services/jobService';
import { getJobApplications, updateApplicationStatus, getEmployerApplications } from '../../services/applicationService';
import { getMyConversations } from '../../services/chatService';
import { useBillingStore } from '../../stores/billingStore';
import { useAuth } from '../../hooks/useAuth';
import { formatters } from '../../utils/formatters';
import { statusLabel } from '../../utils/statuses';
import { useToast } from '../../hooks/useToast';
import ResumeActions from '../../components/profile/ResumeActions';

const APP_STATUSES = ['pending','reviewed','shortlisted','interview','offered','rejected','hired'];

// Pipeline stages on the navy tile. Lime marks the one stage that needs the
// employer's hand (new, unreviewed); the rest step up toward the ink. The
// values are tokens on .workspace-navy, so graphite gets its own ramp.
const PIPELINE = [
  { key: 'pending', label: 'New', swatch: 'var(--pipe-1)' },
  { key: 'reviewed', label: 'Reviewed', swatch: 'var(--pipe-2)' },
  { key: 'shortlisted', label: 'Shortlisted', swatch: 'var(--pipe-3)' },
  { key: 'interview', label: 'Interview', swatch: 'var(--pipe-4)' },
  { key: 'offered', label: 'Offered', swatch: 'var(--pipe-5)' },
  { key: 'hired', label: 'Hired', swatch: 'var(--pipe-6)' },
];

const VACANCY_FILTERS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'active', label: 'Active', test: (j) => j.isActive },
  { key: 'closed', label: 'Closed', test: (j) => !j.isActive },
];
const VACANCY_PREVIEW = 6;

const applicantsOf = (job) => job.applicationCount ?? job.applicantCount ?? 0;

const EmployerDashboard = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [vacancyFilter, setVacancyFilter] = useState('all');
  const [showAllVacancies, setShowAllVacancies] = useState(false);
  const billing = useBillingStore((s) => s.overview);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [jobRes, appRes, convos] = await Promise.all([
        getMyJobs({ page: 1, limit: 100 }),
        getEmployerApplications({ page: 1, limit: 5 }).catch(() => null),
        getMyConversations({ limit: 4 }).catch(() => []),
      ]);
      setJobs(jobRes?.jobs || []); setStats(appRes?.stats || null);
      setRecentApplicants(appRes?.applications || []); setConversations(convos || []);
    } catch { setJobs([]); setStats(null); } finally { setLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(load); }, [load]);
  useEffect(() => { useBillingStore.getState().loadOverview(); }, []);

  const openApplicants = async (job) => {
    setApplicantsJob(job); setApplicantsLoading(true);
    try { const { applications } = await getJobApplications(job._id); setApplicants(applications || []); }
    catch { setApplicants([]); } finally { setApplicantsLoading(false); }
  };

  const handleStatusChange = async (appId, status) => {
    try { await updateApplicationStatus(appId, status); setApplicants((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a)); toast.success(`Marked as ${statusLabel(status).toLowerCase()}`); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to update status'); }
  };

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = user?.firstName || user?.email?.split('@')[0] || 'there';
  const todayLabel = formatters.date(now, { weekday: 'long', month: 'long', day: 'numeric', year: undefined });

  const byStatus = stats?.byStatus || {};
  const statsLoading = loading || !stats;
  const inPipeline = PIPELINE.reduce((sum, s) => sum + (byStatus[s.key] || 0), 0);
  const notProgressed = byStatus.rejected || 0;
  const awaiting = byStatus.pending || 0;
  const activeJobs = jobs.filter((j) => j.isActive).length;
  const closedJobs = jobs.length - activeJobs;

  // "Review" goes straight to the role that most recently drew a new applicant.
  const newest = recentApplicants.find((a) => a.status === 'pending' && (a.job?._id || a.job?.id));
  const reviewTo = newest ? `/jobs/${newest.job._id || newest.job.id}/applicants` : '/jobs/manage';

  const filter = VACANCY_FILTERS.find((f) => f.key === vacancyFilter) || VACANCY_FILTERS[0];
  const filteredJobs = jobs.filter(filter.test);
  const visibleJobs = showAllVacancies ? filteredJobs : filteredJobs.slice(0, VACANCY_PREVIEW);
  const maxApplicants = Math.max(1, ...jobs.map(applicantsOf));

  const postAllowance = billing?.usage?.jobPost;
  const showAllowance = postAllowance && postAllowance.limit !== 0;
  const allowanceUnlimited = postAllowance?.limit === -1;
  const allowancePct = showAllowance && !allowanceUnlimited ? Math.min(100, Math.round((postAllowance.used / Math.max(postAllowance.limit, 1)) * 100)) : 0;

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-10">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] leading-[1.1] tracking-[-0.035em] text-ink sm:text-[2.25rem]">
            {greeting}, {name}<span className="text-brand-ink">.</span>
          </h1>
          <p className="mt-3 text-[0.9375rem] text-ink-2">
            {user?.company?.name && <span className="font-medium text-ink">{user.company.name}</span>}
            {user?.company?.name && <span className="text-ink-3"> · </span>}
            <span className={user?.company?.name ? 'text-ink-3' : ''}>{todayLabel}</span>
          </p>
        </div>
        <Link to="/jobs/post" className={buttonClasses({ variant: 'ink', className: 'self-start sm:self-auto' })}><Plus aria-hidden="true" /> Post a job</Link>
      </header>

      {/* The hiring picture: pipeline and openings, fitted into one board. */}
      <div className="board lg:grid-cols-12">
        <section aria-labelledby="pipeline-title" className="tile workspace-navy flex flex-col bg-surface p-6 sm:p-8 lg:col-span-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="pipeline-title" className="text-[0.9375rem] font-semibold text-ink">Hiring pipeline</h2>
              {statsLoading
                ? <div className="skeleton mt-2 h-4 w-52" aria-hidden="true" />
                : <p className="mt-1 text-sm text-ink-2">{`${stats.total} application${stats.total === 1 ? '' : 's'} across ${jobs.length} role${jobs.length === 1 ? '' : 's'}`}</p>}
            </div>
          </div>

          <div className="mt-7 sm:mt-9" aria-hidden="true">
            {statsLoading ? (
              <div className="skeleton h-3 w-full rounded-full" />
            ) : inPipeline === 0 ? (
              <div className="h-3 rounded-full border border-dashed border-line-strong" />
            ) : (
              <div className="flex h-3 gap-[3px] overflow-hidden rounded-full">
                {PIPELINE.filter((s) => byStatus[s.key]).map((s) => (
                  <span key={s.key} className="h-full min-w-1.5 first:rounded-l-full last:rounded-r-full" style={{ flexGrow: byStatus[s.key], background: s.swatch }} />
                ))}
              </div>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-6">
            {PIPELINE.map((s) => (
              <div key={s.key} className="min-w-0">
                <dt className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2">
                  <span className="size-2 shrink-0 rounded-[2px]" style={{ background: s.swatch }} aria-hidden="true" />
                  {s.label}
                </dt>
                <dd className={`mt-1.5 font-display text-[1.375rem] leading-none tabular-nums ${byStatus[s.key] ? 'text-ink' : 'text-ink-3'}`}>
                  {statsLoading ? <span className="skeleton block h-6 w-8" aria-label="Loading" /> : byStatus[s.key] || 0}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            {statsLoading ? (
              <div className="skeleton h-4 w-60" aria-hidden="true" />
            ) : awaiting > 0 ? (
              <>
                <p className="text-sm text-ink-2">
                  <span className="mr-2 inline-block size-2 rounded-full bg-[var(--pipe-1)] align-middle" aria-hidden="true" />
                  <span className="font-semibold text-ink">{awaiting} new</span> waiting for your review
                  {notProgressed > 0 && <span className="text-ink-3"> · {notProgressed} not progressed</span>}
                </p>
                <Link to={reviewTo} className={buttonClasses({ variant: 'lime', size: 'sm', className: 'self-start sm:self-auto dark:bg-transparent dark:text-ink dark:ring-1 dark:ring-line-strong dark:hover:bg-sunken' })}>
                  Review applicants <ArrowRight aria-hidden="true" />
                </Link>
              </>
            ) : (
              <p className="text-sm text-ink-2">
                {stats.total > 0 ? 'You’re up to date. No new applications waiting.' : 'Applications will flow in here once your roles go live.'}
                {notProgressed > 0 && <span className="text-ink-3"> · {notProgressed} not progressed</span>}
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="openings-title" className="tile flex flex-col p-6 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:p-8 lg:col-span-4 lg:flex">
          <div>
            <h2 id="openings-title" className="text-[0.9375rem] font-semibold text-ink">Openings</h2>
            <div className="mt-6 flex items-baseline gap-3">
              {loading
                ? <span className="skeleton block h-9 w-12" aria-hidden="true" />
                : <p className="font-display text-[2.25rem] leading-none tracking-[-0.03em] text-ink tabular-nums">{activeJobs}</p>}
              <p className="text-sm text-ink-2">{loading ? '' : `active of ${jobs.length} posted`}</p>
            </div>
            {!loading && closedJobs > 0 && <p className="mt-2 text-[0.8125rem] text-ink-3">{closedJobs} closed</p>}
          </div>

          {showAllowance && (
            <div className="mt-7 sm:max-lg:mt-0 sm:max-lg:self-end">
              <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                <span className="text-ink-2">Job posts{postAllowance.resets ? ' this month' : ''}</span>
                <span className="font-medium text-ink tabular-nums">{allowanceUnlimited ? `${postAllowance.used} · unlimited` : `${postAllowance.used} / ${postAllowance.limit}`}</span>
              </div>
              {!allowanceUnlimited && (
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"
                  role="progressbar" aria-label="Job posts used" aria-valuemin={0} aria-valuemax={postAllowance.limit} aria-valuenow={postAllowance.used}
                >
                  <div className={`h-full rounded-full ${allowancePct >= 100 ? 'bg-danger' : 'bg-ink'}`} style={{ width: `${allowancePct}%` }} />
                </div>
              )}
              {allowancePct >= 100 && <p className="mt-2 text-[0.8125rem] text-danger">You’ve used every post on your plan.</p>}
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-7 text-[0.8125rem] sm:col-span-2">
            <Link to="/jobs/manage" className="link">Manage jobs <ArrowRight size={14} aria-hidden="true" /></Link>
            {showAllowance && <Link to="/billing/pricing" className="font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline">Plans</Link>}
          </div>
        </section>
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:mt-14 lg:grid-cols-12">
        <Section
          className="lg:col-span-8"
          title="Vacancies"
          action={<Link to="/jobs/manage" className="link">Manage all <ArrowRight size={14} aria-hidden="true" /></Link>}
        >
          {loading ? (
            <div className="flex flex-col gap-2 py-3" aria-hidden="true">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
          ) : jobs.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No jobs posted yet"
              description="Post your first role and applications will start landing."
              action={<Link to="/jobs/post" className={buttonClasses({ variant: 'ink', size: 'sm' })}><Plus aria-hidden="true" /> Post your first job</Link>}
            />
          ) : (
            <>
              <div className="flex gap-5 border-b border-line pt-3" role="group" aria-label="Filter vacancies">
                {VACANCY_FILTERS.map((f) => {
                  const n = jobs.filter(f.test).length;
                  const on = f.key === vacancyFilter;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => { setVacancyFilter(f.key); setShowAllVacancies(false); }}
                      className={`-mb-px border-b-2 pb-2.5 text-[0.8125rem] transition-colors ${on ? 'border-ink font-semibold text-ink' : 'border-transparent font-medium text-ink-3 hover:text-ink'}`}
                    >
                      {f.label} <span className="ml-0.5 font-normal tabular-nums text-ink-3">{n}</span>
                    </button>
                  );
                })}
              </div>

              {filteredJobs.length === 0 ? (
                <p className="py-6 text-sm text-ink-3">No {filter.label.toLowerCase()} vacancies.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {visibleJobs.map((job) => {
                    const count = applicantsOf(job);
                    return (
                      <li key={job._id} className="row-link gap-4 py-4 sm:gap-6">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[0.9375rem] font-semibold text-ink">{job.title}</p>
                          <p className="mt-0.5 truncate text-[0.8125rem] text-ink-3">
                            {[job.location, job.jobType, job.createdAt && `Posted ${formatters.relativeTime(job.createdAt)}`].filter(Boolean).join(' · ')}
                          </p>
                          <p className="mt-1.5 flex items-center gap-3 text-[0.8125rem] sm:hidden">
                            <StatusTag plain tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                            <span className="text-ink-2 tabular-nums">{count} applicant{count === 1 ? '' : 's'}</span>
                          </p>
                        </div>
                        <div className="hidden w-32 shrink-0 md:block">
                          <p className="text-[0.8125rem] text-ink-2 tabular-nums"><span className="font-semibold text-ink">{count}</span> applicant{count === 1 ? '' : 's'}</p>
                          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                            <div className="h-full rounded-full bg-ink/70" style={{ width: `${Math.round((count / maxApplicants) * 100)}%` }} />
                          </div>
                        </div>
                        <div className="hidden w-16 shrink-0 sm:block">
                          <StatusTag plain tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => openApplicants(job)} className="-mr-3 shrink-0" aria-label={`View applicants for ${job.title}`}>
                          Applicants <ArrowRight aria-hidden="true" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {filteredJobs.length > VACANCY_PREVIEW && (
                <button type="button" onClick={() => setShowAllVacancies((v) => !v)} className="link mt-3 text-[0.8125rem]">
                  {showAllVacancies ? 'Show fewer' : `Show all ${filteredJobs.length}`}
                </button>
              )}
            </>
          )}
        </Section>

        <div className="grid content-start gap-12 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <Section className="md:col-span-2 lg:col-span-1" title="Recent applicants">
            {loading ? (
              <div className="flex flex-col gap-2 py-3" aria-hidden="true">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
            ) : recentApplicants.length === 0 ? (
              <p className="flex items-center gap-2.5 py-4 text-sm text-ink-3">
                <UserPlus size={16} strokeWidth={1.8} aria-hidden="true" /> New applicants will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {recentApplicants.map((app) => {
                  const applicantId = app.applicant?._id || app.applicant?.id;
                  const fullName = [app.applicant?.firstName, app.applicant?.lastName].filter(Boolean).join(' ') || app.applicant?.email || 'Applicant';
                  const body = (
                    <>
                      <Avatar user={app.applicant} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{fullName}</p>
                        <p className="truncate text-[0.8125rem] text-ink-3">{app.job?.title || 'Job'} · {formatters.relativeTime(app.appliedAt)}</p>
                      </div>
                      <StatusTag plain status={app.status} />
                    </>
                  );
                  return (
                    <li key={app.id}>
                      {applicantId
                        ? <Link to={`/candidate/${applicantId}`} className="row-link gap-3 py-3">{body}</Link>
                        : <div className="row-link gap-3 py-3">{body}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          <Section title="Activity">
            <ActivityFeed />
          </Section>

          <Section title="Messages" action={<Link to="/chat" className="link">Open <ArrowRight size={14} aria-hidden="true" /></Link>}>
            <ConversationPreviewList conversations={conversations} loading={loading} fallbackName="Candidate" />
          </Section>
        </div>
      </div>

      {applicantsJob && (
        <Modal isOpen={!!applicantsJob} onClose={() => { setApplicantsJob(null); setApplicants([]); }} title={`Applicants — ${applicantsJob.title}`} size="lg">
          {applicantsLoading ? (
            <div className="flex flex-col gap-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
          ) : applicants.length === 0 ? (
            <EmptyState compact icon={UserPlus} title="No applications yet" description="Candidates who apply to this role will appear here." />
          ) : (
            <ul className="-mx-6 divide-y divide-line border-y border-line">
              {applicants.map((app) => (
                <li key={app.id} className="px-6 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Avatar user={app.applicant} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{app.applicant?.firstName} {app.applicant?.lastName}</p>
                      <p className="truncate text-[0.8125rem] text-ink-3">{app.applicant?.email} · {formatters.relativeTime(app.appliedAt)}</p>
                    </div>
                    {(app.resumeSnapshot?.url || app.applicant?.profile?.resume?.url) && (
                      <ResumeActions applicationId={app.id} name={`${app.applicant?.firstName || ''} ${app.applicant?.lastName || ''}`.trim() || 'applicant'} />
                    )}
                    <label className="sr-only" htmlFor={`status-${app.id}`}>Status for {app.applicant?.firstName}</label>
                    <select id={`status-${app.id}`} value={app.status} onChange={(e) => handleStatusChange(app.id, e.target.value)} className="field h-9 min-h-0 w-auto py-1.5 text-sm">
                      {APP_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                    </select>
                  </div>
                  {app.coverLetter && <p className="mt-3 line-clamp-4 rounded-xl bg-sunken px-3.5 py-2.5 text-sm whitespace-pre-line text-ink-2">{app.coverLetter}</p>}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex justify-end">
            <Link to={`/jobs/${applicantsJob._id}/applicants`} className="link text-sm">
              Open full applicant view <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default EmployerDashboard;
