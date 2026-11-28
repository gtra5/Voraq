import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Check, ExternalLink, SearchX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobListItem from '../../components/jobs/JobListItem';
import PageHeader from '../../components/ui/PageHeader';
import Section from '../../components/ui/Section';
import CompanyMark from '../../components/jobs/CompanyMark';
import StatusTag from '../../components/ui/StatusTag';
import Notice from '../../components/ui/Notice';
import { buttonClasses } from '../../components/ui/buttonStyles';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ReportButton from '../../components/report/ReportButton';
import { getJobById, getSimilarJobs } from '../../services/jobService';
import { applyToJob } from '../../services/applicationService';
import { getExternalJobById } from '../../services/externalJobService';
import EmptyState from '../../components/ui/EmptyState';
import { detectLanguage, translateUrl } from '../../utils/language';
import { formatters } from '../../utils/formatters';
import { computeMatchScore } from '../../utils/matching';
import { useAuth } from '../../hooks/useAuth';
import Seo from '../../components/Seo';

const JobDetail = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source');
  const { user, isAuthenticated } = useAuth();
  const [job, setJob] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const isMongoId = /^[0-9a-fA-F]{24}$/.test(jobId);
        if (isMongoId && !source) {
          // Internal (employer-posted) job
          const j = await getJobById(jobId);
          const s = await getSimilarJobs(jobId, 3).catch(() => []);
          if (!cancelled) { setJob(j); setSimilar(s || []); }
        } else {
          // External job: use the card's copy instantly if we have it
          // (clicked from a list), otherwise ask the server for this ONE job
          // (page refresh, shared link, bookmark).
          const passed = location.state?.job;
          const ext = passed && String(passed.id) === String(jobId)
            ? passed
            : await getExternalJobById(jobId, source);
          if (!cancelled) { setJob(ext); setSimilar([]); }
        }
      } catch {
        // Stay on the page and say what happened instead of silently
        // bouncing to the dashboard.
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [jobId, source, location.state]);

  const handleApply = async (e) => {
    e.preventDefault(); setApplyError(''); setApplying(true);
    try { await applyToJob(jobId, { coverLetter }); setApplied(true); setApplyOpen(false); }
    catch (err) { setApplyError(err.response?.data?.message || 'Failed to submit application'); }
    finally { setApplying(false); }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-6" role="status" aria-label="Loading job">
        <div className="skeleton h-4 w-20" />
        <div className="flex items-center gap-4"><div className="skeleton size-14 rounded-2xl" /><div className="skeleton h-9 w-2/5" /></div>
        <div className="skeleton h-24 rounded-[1.75rem]" />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex flex-col gap-3"><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-11/12" /><div className="skeleton h-4 w-4/5" /></div>
          <div className="skeleton h-40" />
        </div>
      </div>
    </DashboardLayout>
  );
  if (notFound || !job) return (
    <DashboardLayout>
      <PageHeader back={{ to: '/jobs', label: 'All jobs' }} title="Job not found" />
      <EmptyState
        icon={SearchX}
        title="This job is no longer available"
        description="The listing may have been removed or expired at its source."
        action={<Button variant="secondary" size="sm" onClick={() => navigate('/jobs')}>Back to all jobs</Button>}
      />
    </DashboardLayout>
  );

  const salary = job.salary;
  const hasSalary = salary && (salary.min || salary.max);
  const isOwner = user && job.employer?._id === user._id;
  const isJobSeeker = user?.role === 'jobseeker';
  const isExternal = Boolean(job.source && !job._id);
  const company = job.employer?.company?.name || job.company;
  const canReport = Boolean(
    isAuthenticated && !isOwner && !isExternal && job.employer?._id &&
    (user?.role === 'jobseeker' || user?.role === 'employer'),
  );
  const postedAt = job.createdAt || job.postedAt;
  const descriptionText = typeof job.description === 'string' ? job.description : '';
  const language = isExternal ? detectLanguage(descriptionText) : 'English';
  const matchScore = computeMatchScore(job, user);
  const skills = job.skills?.length > 0 ? job.skills : job.tags || [];
  const matchLabel = matchScore >= 75 ? 'Strong match' : matchScore >= 50 ? 'Good match' : 'Low match';
  const meta = [job.location, job.jobType, job.experienceLevel, job.category].filter(Boolean);

  const applyAction = applied ? (
    <StatusTag tone="success"><Check size={13} aria-hidden="true" /> Application sent</StatusTag>
  ) : isExternal ? (
    <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses({ size: 'lg' })}>
      Apply on {job.source} <ExternalLink aria-hidden="true" />
    </a>
  ) : (!isOwner && (isJobSeeker || !user)) ? (
    <Button size="lg" onClick={() => { if (!isAuthenticated) { navigate('/auth/signin'); return; } setApplyOpen(true); }}>Apply now</Button>
  ) : null;

  // Key facts as fitted pieces; only the ones this listing actually has.
  const facts = [
    hasSalary && { key: 'salary', label: 'Salary', value: formatters.salaryRange(salary.min, salary.max, salary.currency) },
    job.applicationDeadline && { key: 'deadline', label: 'Apply by', value: formatters.date(job.applicationDeadline) },
    { key: 'posted', label: 'Posted', value: postedAt ? formatters.relativeTime(postedAt) : 'Recently', hint: postedAt ? formatters.date(postedAt) : undefined },
  ].filter(Boolean);
  const boardCols = facts.length + (matchScore !== null ? 1 : 0);

  return (
    <DashboardLayout>
      <Seo title={job?.title ? (company ? `${job.title} at ${company}` : job.title) : 'Job Details'} />

      <PageHeader
        back={{ to: '/jobs', label: 'All jobs' }}
        title={job.title}
        actions={(applyAction || canReport) && (
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            {applyAction}
            {canReport && (
              <ReportButton
                label="Report this job"
                reportedUser={{ id: job.employer._id, name: company || 'this employer' }}
                jobId={job._id}
                className="-mr-3"
              />
            )}
          </div>
        )}
      >
        <div className="mt-4 flex items-center gap-3">
          <CompanyMark name={company || job.title} logoUrl={job.employer?.company?.logo?.url} size="sm" />
          <p className="min-w-0 text-[0.9375rem] text-ink-2">
            {company && <span className="font-semibold text-ink">{company}</span>}
            {company && meta.length > 0 && <span className="text-ink-3"> · </span>}
            {meta.join(' · ')}
            {isExternal && <span className="text-ink-3"> · via {job.source}</span>}
          </p>
        </div>
      </PageHeader>

      <dl className={`board grid-cols-2 ${boardCols >= 4 ? 'md:grid-cols-4' : boardCols === 3 ? 'md:grid-cols-3' : ''}`}>
        {facts.map((f) => (
          <div key={f.key} className="tile px-5 py-4 sm:px-6 sm:py-5">
            <dt className="text-[0.8125rem] text-ink-3">{f.label}</dt>
            <dd className="mt-1 text-[1.0625rem] font-semibold text-ink tabular-nums">{f.value}</dd>
            {f.hint && <dd className="text-[0.8125rem] text-ink-3">{f.hint}</dd>}
          </div>
        ))}
        {matchScore !== null && (
          <div className="tile brand-piece px-5 py-4 sm:px-6 sm:py-5">
            <dt className="text-[0.8125rem] text-current/75">Your match</dt>
            <dd className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-[1.375rem] leading-none text-[var(--piece-mark)] tabular-nums">{matchScore}%</span>
              <span className="text-[0.8125rem] font-medium text-current/85">{matchLabel}</span>
            </dd>
            <dd className="mt-2.5">
              <span className="block h-1 overflow-hidden rounded-full bg-current/15" role="progressbar" aria-valuenow={matchScore} aria-valuemin={0} aria-valuemax={100} aria-label="Match score">
                <span className="block h-full rounded-full bg-[var(--piece-mark)]" style={{ width: `${matchScore}%` }} />
              </span>
            </dd>
          </div>
        )}
      </dl>
      {matchScore !== null && (
        <p className="mt-2.5 text-[0.8125rem] text-ink-3">Your match compares your skills and headline with this role.</p>
      )}

      <div className="mt-12 grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="flex min-w-0 flex-col gap-10">
          <section>
            <h2 className="border-b border-line-strong pb-3 text-[0.9375rem] font-semibold text-ink">About the role</h2>
            {isExternal && language !== 'English' && (
              <Notice tone="info" className="mt-4">
                This listing is written in {language}.{' '}
                <a href={translateUrl(descriptionText)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">Translate to English</a>
              </Notice>
            )}
            <p className="mt-5 max-w-[68ch] text-[0.9375rem] leading-[1.7] whitespace-pre-line text-ink-2">{descriptionText || 'No description provided.'}</p>
            {isExternal && <p className="mt-4 text-[0.8125rem] text-ink-3">Formatting may be inconsistent from source.</p>}
          </section>
          {job.requirements?.length > 0 && (
            <section>
              <h2 className="border-b border-line-strong pb-3 text-[0.9375rem] font-semibold text-ink">What you’ll need</h2>
              <ul className="mt-2 max-w-[68ch] divide-y divide-line">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex gap-4 py-3 text-[0.9375rem] leading-relaxed text-ink-2">
                    <span className="w-5 shrink-0 pt-px font-display text-[0.8125rem] text-ink-3 tabular-nums">{String(i + 1).padStart(2, '0')}</span>{r}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {job.benefits?.length > 0 && (
            <section>
              <h2 className="border-b border-line-strong pb-3 text-[0.9375rem] font-semibold text-ink">Benefits</h2>
              <ul className="mt-2 max-w-[68ch] divide-y divide-line">
                {job.benefits.map((b, i) => (
                  <li key={i} className="flex gap-3 py-3 text-[0.9375rem] leading-relaxed text-ink-2">
                    <Check size={17} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />{b}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {skills.length > 0 && (
            <section>
              <h2 className="border-b border-line-strong pb-3 text-[0.9375rem] font-semibold text-ink">Skills</h2>
              <div className="mt-4 flex flex-wrap gap-2">{skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </section>
          )}
          {applyAction && !applied && (
            <div className="hidden flex-wrap items-center gap-4 border-t border-line-strong pt-6 lg:flex">
              {applyAction}
              <p className="text-sm text-ink-3">{isExternal ? `You’ll finish your application on ${job.source}.` : 'A cover letter is optional.'}</p>
            </div>
          )}
        </article>

        <aside className="flex min-w-0 flex-col gap-10 lg:sticky lg:top-8">
          {similar.length > 0 && (
            <Section title="Similar roles">
              <div className="divide-y divide-line">{similar.map((j) => <JobListItem key={j._id} job={j} compact />)}</div>
            </Section>
          )}
        </aside>
      </div>

      {applyAction && !applied && (
        <div className="sticky bottom-0 z-20 -mx-4 mt-10 flex items-center justify-between gap-4 border-t border-line-strong bg-paper px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden">
          <p className="min-w-0 truncate text-sm text-ink-2">
            {hasSalary ? <span className="font-semibold text-ink tabular-nums">{formatters.salaryRange(salary.min, salary.max, salary.currency)}</span> : company}
          </p>
          <div className="shrink-0 [&>*]:h-11 [&>*]:px-5 [&>*]:text-[0.9375rem]">{applyAction}</div>
        </div>
      )}

      <Modal isOpen={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply to ${job.title}`} size="md">
        <form onSubmit={handleApply} className="flex flex-col gap-5">
          {company && <p className="-mt-1 text-sm text-ink-2">Applying to {company}.</p>}
          <div>
            <label htmlFor="cover-letter" className="field-label">Cover letter <span className="font-normal text-ink-3">(optional)</span></label>
            <textarea id="cover-letter" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={7} maxLength={2000} placeholder="A few lines on why this role fits you." className="field" />
            <p className="field-hint text-right tabular-nums">{coverLetter.length}/2000</p>
          </div>
          {applyError && <Notice>{applyError}</Notice>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button type="submit" loading={applying}>Send application</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default JobDetail;
