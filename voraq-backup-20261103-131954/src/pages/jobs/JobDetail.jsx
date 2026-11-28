import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarDays, Check, ExternalLink, MapPin, SearchX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobCard from '../../components/jobs/JobCard';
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
      <div className="flex flex-col gap-6" aria-label="Loading job">
        <div className="skeleton h-5 w-24" />
        <div className="skeleton h-44 rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="skeleton h-80 rounded-3xl" />
          <div className="skeleton h-40 rounded-3xl" />
        </div>
      </div>
    </DashboardLayout>
  );
  if (notFound || !job) return (
    <DashboardLayout>
      <div className="card">
        <EmptyState
          icon={SearchX}
          title="This job is no longer available"
          description="The listing may have been removed or expired at its source."
          action={<Button variant="secondary" size="sm" onClick={() => navigate('/jobs')}>Back to all jobs</Button>}
        />
      </div>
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

  const applyAction = applied ? (
    <StatusTag tone="success"><Check size={13} aria-hidden="true" /> Applied</StatusTag>
  ) : isExternal ? (
    <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses({ size: 'lg' })}>
      Apply on {job.source} <ExternalLink aria-hidden="true" />
    </a>
  ) : (!isOwner && (isJobSeeker || !user)) ? (
    <Button size="lg" onClick={() => { if (!isAuthenticated) { navigate('/auth/signin'); return; } setApplyOpen(true); }}>Apply now</Button>
  ) : null;

  return (
    <DashboardLayout>
      <Seo title={job?.title ? (company ? `${job.title} at ${company}` : job.title) : 'Job Details'} />

      <Link to="/jobs" className="mb-5 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-ink-2 hover:text-ink">
        <ArrowLeft size={15} aria-hidden="true" /> All jobs
      </Link>

      <header className="card p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <CompanyMark name={company || job.title} logoUrl={job.employer?.company?.logo?.url} size="lg" />
            <div className="min-w-0">
              {company && <p className="text-[0.9375rem] font-medium text-ink-2">{company}</p>}
              <h1 className="mt-1 text-[1.5rem] leading-[1.2] tracking-[-0.02em] text-ink sm:text-[1.875rem]">{job.title}</h1>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
            {applyAction}
            {canReport && (
              <ReportButton
                label="Report this job"
                reportedUser={{ id: job.employer._id, name: company || 'this employer' }}
                jobId={job._id}
              />
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {isExternal && <span className="chip bg-brand-soft text-brand-ink">via {job.source}</span>}
          {job.location && <span className="chip"><MapPin size={13} aria-hidden="true" /> {job.location}</span>}
          {job.jobType && <span className="chip"><Briefcase size={13} aria-hidden="true" /> {job.jobType}</span>}
          {job.experienceLevel && <span className="chip">{job.experienceLevel}</span>}
          {job.category && <span className="chip">{job.category}</span>}
        </div>

        {(hasSalary || job.applicationDeadline) && (
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-6">
            {hasSalary && (
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Salary</p>
                <p className="mt-1 text-lg font-semibold text-ink tabular-nums">{formatters.salaryRange(salary.min, salary.max, salary.currency)}</p>
              </div>
            )}
            {job.applicationDeadline && (
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Application deadline</p>
                <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-ink"><CalendarDays size={17} className="text-ink-3" aria-hidden="true" /> {formatters.date(job.applicationDeadline)}</p>
              </div>
            )}
          </div>
        )}
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="card flex flex-col gap-8 p-6 sm:p-8">
          <section>
            <h2 className="text-base font-semibold text-ink">Description</h2>
            {isExternal && language !== 'English' && (
              <Notice tone="info">
                This listing is written in {language}.{' '}
                <a href={translateUrl(descriptionText)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">Translate to English</a>
              </Notice>
            )}
            <p className="mt-3 max-w-[68ch] text-[0.9375rem] leading-relaxed whitespace-pre-line text-ink-2">{descriptionText || 'No description provided.'}</p>
            {isExternal && <p className="mt-4 text-[0.8125rem] text-ink-3">Formatting may be inconsistent from source.</p>}
          </section>
          {job.requirements?.length > 0 && (
            <section>
              <h2 className="text-base font-semibold text-ink">Requirements</h2>
              <ul className="mt-3 flex max-w-[68ch] flex-col gap-2.5">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink-2">
                    <span className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />{r}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {job.benefits?.length > 0 && (
            <section>
              <h2 className="text-base font-semibold text-ink">Benefits</h2>
              <ul className="mt-3 flex max-w-[68ch] flex-col gap-2.5">
                {job.benefits.map((b, i) => (
                  <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink-2">
                    <Check size={17} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />{b}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {skills.length > 0 && (
            <section>
              <h2 className="text-base font-semibold text-ink">Skills</h2>
              <div className="mt-3 flex flex-wrap gap-2">{skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </section>
          )}
        </article>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-8">
          {matchScore !== null && (
            <div className="card p-6">
              <p className="text-sm font-semibold text-ink">Your match</p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">{matchScore}%</span>
                <span className={`text-sm font-semibold ${matchScore >= 75 ? 'text-success' : matchScore >= 50 ? 'text-brand-ink' : 'text-ink-3'}`}>{matchLabel}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={matchScore} aria-valuemin={0} aria-valuemax={100} aria-label="Match score">
                <div className={`h-full rounded-full ${matchScore >= 75 ? 'bg-success' : 'bg-brand'}`} style={{ width: `${matchScore}%` }} />
              </div>
              <p className="mt-3 text-[0.8125rem] text-ink-3">Incl. verified skills. Take assessments to raise your match.</p>
            </div>
          )}
          <div className="card p-6">
            <p className="text-sm font-semibold text-ink">Posted</p>
            <p className="mt-1 text-[0.9375rem] text-ink-2">
              {postedAt ? <>{formatters.relativeTime(postedAt)} <span className="text-ink-3">· {formatters.date(postedAt)}</span></> : 'Recently'}
            </p>
          </div>
          {similar.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-ink">Similar roles</h2>
              <div className="flex flex-col gap-3">{similar.map((j) => <JobCard key={j._id} job={j} />)}</div>
            </section>
          )}
        </aside>
      </div>

      <Modal isOpen={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply — ${job.title}`} size="md">
        <form onSubmit={handleApply} className="flex flex-col gap-5">
          <div>
            <label htmlFor="cover-letter" className="field-label">Cover letter <span className="font-normal text-ink-3">(optional)</span></label>
            <textarea id="cover-letter" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={7} maxLength={2000} placeholder="Why are you a great fit for this role?" className="field" />
            <p className="field-hint text-right tabular-nums">{coverLetter.length}/2000</p>
          </div>
          {applyError && <Notice>{applyError}</Notice>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button type="submit" loading={applying}>Submit application</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default JobDetail;
