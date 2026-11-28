import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronRight, MessageSquare, Pencil, UserPlus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import FilterTabs from '../../components/ui/FilterTabs';
import Avatar from '../../components/chat/Avatar';
import ResumeActions from '../../components/profile/ResumeActions';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getJobApplications, updateApplicationStatus } from '../../services/applicationService';
import { getJobById } from '../../services/jobService';
import { formatters } from '../../utils/formatters';
import { statusLabel } from '../../utils/statuses';
import { useToast } from '../../hooks/useToast';

const APP_STATUSES = ['pending','reviewed','shortlisted','interview','offered','rejected','hired'];

const STAGE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'New' },
  { key: 'reviewed', label: 'Reviewed' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'offered', label: 'Offered' },
  { key: 'hired', label: 'Hired' },
  { key: 'rejected', label: 'Rejected' },
];

const JobApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState('all');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [jobData, applicationsData] = await Promise.all([getJobById(jobId), getJobApplications(jobId)]);
      setJob(jobData);
      setApplications(applicationsData.applications || []);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [jobId, toast]);

  useEffect(() => { Promise.resolve().then(() => loadData()); }, [loadData]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try { await updateApplicationStatus(applicationId, newStatus); toast.success(`Moved to ${statusLabel(newStatus).toLowerCase()}`); loadData(); }
    catch { toast.error('Failed to update status'); }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-5" role="status" aria-label="Loading applicants">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-9 w-72" />
        <div className="skeleton mt-4 h-8 w-full max-w-lg" />
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}
      </div>
    </DashboardLayout>
  );

  const counts = applications.reduce((acc, a) => ({ ...acc, [a.status]: (acc[a.status] || 0) + 1 }), {});
  const tabs = STAGE_TABS
    .map((t) => ({ ...t, count: t.key === 'all' ? applications.length : counts[t.key] || 0 }))
    .filter((t) => t.key === 'all' || t.count > 0 || t.key === stage);
  const visible = stage === 'all' ? applications : applications.filter((a) => a.status === stage);

  return (
    <DashboardLayout>
      <PageHeader
        back={{ to: '/jobs/manage', label: 'Manage jobs' }}
        title={job?.title || 'Applicants'}
        description={[
          `${applications.length} applicant${applications.length === 1 ? '' : 's'}`,
          job?.location,
          job && (job.isActive ? 'Active' : 'Closed'),
        ].filter(Boolean).join(' · ')}
        actions={job && <Link to={`/jobs/${jobId}/edit`} className={buttonClasses({ variant: 'secondary', size: 'sm' })}><Pencil aria-hidden="true" /> Edit job</Link>}
      />

      {applications.length === 0 ? (
        <EmptyState icon={UserPlus} title="No applicants yet" description="People who apply to this role will appear here, ready to review." />
      ) : (
        <>
          <FilterTabs label="Filter by stage" options={tabs} value={stage} onChange={setStage} />
          {visible.length === 0 ? (
            <p className="py-8 text-sm text-ink-3">Nobody at this stage right now.</p>
          ) : (
            <ul className="divide-y divide-line">
              {visible.map((application) => {
                const applicant = application.applicant;
                const fullName = [applicant?.firstName, applicant?.lastName].filter(Boolean).join(' ') || applicant?.email || 'Applicant';
                const profileLink = { pathname: `/candidate/${applicant?._id}`, state: { application: { ...application, job: { _id: jobId, title: job?.title } } } };
                return (
                  <li key={application.id} className="py-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <Link to={profileLink.pathname} state={profileLink.state} className="shrink-0 rounded-full" tabIndex={-1} aria-hidden="true">
                          <Avatar user={applicant} size="md" />
                        </Link>
                        <div className="min-w-0">
                          <Link to={profileLink.pathname} state={profileLink.state} className="text-[0.9375rem] font-semibold text-ink underline-offset-4 hover:underline">{fullName}</Link>
                          {applicant?.profile?.headline && <p className="truncate text-sm text-ink-2">{applicant.profile.headline}</p>}
                          <p className="truncate text-[0.8125rem] text-ink-3">{applicant?.email} · Applied {formatters.relativeTime(application.appliedAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pl-[3.375rem] md:shrink-0 md:pl-0">
                        <label htmlFor={`status-${application.id}`} className="sr-only">Stage for {fullName}</label>
                        <select
                          id={`status-${application.id}`}
                          value={application.status}
                          onChange={(e) => handleStatusChange(application.id, e.target.value)}
                          className="field h-9 min-h-0 w-[8.5rem] py-1.5 text-sm"
                        >
                          {APP_STATUSES.map((st) => <option key={st} value={st}>{statusLabel(st)}</option>)}
                        </select>
                        {(application.resumeSnapshot?.url || applicant?.profile?.resume?.url) && (
                          <ResumeActions applicationId={application.id} name={fullName} />
                        )}
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/chat?userId=${applicant?._id}`)}>
                          <MessageSquare aria-hidden="true" /> Message
                        </Button>
                      </div>
                    </div>
                    {application.coverLetter && (
                      <details className="group mt-3 pl-[3.375rem]">
                        <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-[0.8125rem] font-medium text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                          <ChevronRight size={14} className="transition-transform group-open:rotate-90" aria-hidden="true" /> Cover letter
                        </summary>
                        <p className="mt-2 max-w-[68ch] text-sm leading-relaxed whitespace-pre-line text-ink-2">{application.coverLetter}</p>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default JobApplicants;
