import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MessageSquare, UserPlus, ExternalLink } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import StatusTag from '../../components/ui/StatusTag';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import Avatar from '../../components/chat/Avatar';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getJobApplications, updateApplicationStatus } from '../../services/applicationService';
import { getJobById } from '../../services/jobService';
import { formatters } from '../../utils/formatters';
import { statusLabel } from '../../utils/statuses';
import { useToast } from '../../hooks/useToast';

const APP_STATUSES = ['pending','reviewed','shortlisted','interview','offered','rejected','hired'];

const BackLink = () => (
  <Link to="/dashboard/employer" className="mb-5 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-ink-2 hover:text-ink">
    <ArrowLeft size={15} aria-hidden="true" /> Back to dashboard
  </Link>
);

const JobApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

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
    try { await updateApplicationStatus(applicationId, newStatus); toast.success('Status updated'); loadData(); }
    catch { toast.error('Failed to update status'); }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-5">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-10 w-72" />
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-3xl" />)}
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <BackLink />
      <PageHeader
        title={job?.title || 'Applicants'}
        description={`Manage applications for this position · ${applications.length} total`}
      />

      {applications.length === 0 ? (
        <div className="card">
          <EmptyState icon={UserPlus} title="No applications yet" description="Applications will appear here once candidates apply" />
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {applications.map((application) => {
            const applicant = application.applicant;
            const fullName = [applicant?.firstName, applicant?.lastName].filter(Boolean).join(' ') || applicant?.email || 'Applicant';
            return (
              <li key={application.id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <Link to={`/candidate/${applicant?._id}`} className="shrink-0 rounded-full" aria-label={`View ${fullName}'s profile`}>
                      <Avatar user={applicant} size="lg" />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <Link to={`/candidate/${applicant?._id}`} className="font-semibold text-ink hover:text-brand-ink hover:underline">{fullName}</Link>
                        <StatusTag status={application.status} />
                      </div>
                      {applicant?.profile?.headline && <p className="mt-0.5 text-sm text-ink-2">{applicant.profile.headline}</p>}
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-ink-3">
                        <span className="truncate">{applicant?.email}</span>
                        <span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden="true" /> Applied {formatters.relativeTime(application.appliedAt)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:shrink-0">
                    <label htmlFor={`status-${application.id}`} className="sr-only">Status for {fullName}</label>
                    <select
                      id={`status-${application.id}`}
                      value={application.status}
                      onChange={(e) => handleStatusChange(application.id, e.target.value)}
                      className="field h-9 min-h-0 w-auto py-1.5 text-sm"
                    >
                      {APP_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                    </select>
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/chat?userId=${applicant?._id}`)}>
                      <MessageSquare aria-hidden="true" /> Message
                    </Button>
                    <Link to={`/candidate/${applicant?._id}`} className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
                      <ExternalLink aria-hidden="true" /> Profile
                    </Link>
                  </div>
                </div>

                {application.coverLetter && (
                  <div className="mt-4 rounded-2xl bg-sunken px-4 py-3">
                    <p className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Cover letter</p>
                    <p className="mt-1 text-sm whitespace-pre-line text-ink-2">{application.coverLetter}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DashboardLayout>
  );
};

export default JobApplicants;
