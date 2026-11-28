import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Plus, Users, UserPlus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusTag from '../../components/ui/StatusTag';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Panel from '../../components/ui/Panel';
import PageHeader from '../../components/ui/PageHeader';
import StatStrip from '../../components/ui/StatStrip';
import EmptyState from '../../components/ui/EmptyState';
import { buttonClasses } from '../../components/ui/buttonStyles';
import Avatar from '../../components/chat/Avatar';
import ConversationPreviewList from '../../components/chat/ConversationPreviewList';
import { getMyJobs } from '../../services/jobService';
import { getJobApplications, updateApplicationStatus, getEmployerApplications } from '../../services/applicationService';
import { getMyConversations } from '../../services/chatService';
import { formatters } from '../../utils/formatters';
import { statusLabel } from '../../utils/statuses';
import { useToast } from '../../hooks/useToast';

const APP_STATUSES = ['pending','reviewed','shortlisted','interview','offered','rejected','hired'];

const EmployerDashboard = () => {
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);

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

  const openApplicants = async (job) => {
    setApplicantsJob(job); setApplicantsLoading(true);
    try { const { applications } = await getJobApplications(job._id); setApplicants(applications || []); }
    catch { setApplicants([]); } finally { setApplicantsLoading(false); }
  };

  const handleStatusChange = async (appId, status) => {
    try { await updateApplicationStatus(appId, status); setApplicants((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a)); toast.success(`Marked as ${statusLabel(status).toLowerCase()}`); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to update status'); }
  };

  const byStatus = stats?.byStatus || {};
  const activeJobs = jobs.filter((j) => j.isActive).length;
  const statsLoading = loading || !stats;

  return (
    <DashboardLayout>
      <PageHeader
        title="Employer hub"
        description="Post roles, review applicants and watch your pipeline — everything you need to hire, in one place."
        actions={<Link to="/jobs/post" className={buttonClasses()}><Plus aria-hidden="true" /> Post a job</Link>}
      />

      <div className="flex flex-col gap-6">
        <StatStrip
          items={[
            { label: 'Active listings', value: loading ? '—' : activeJobs, hint: `${jobs.length} total posting${jobs.length !== 1 ? 's' : ''}` },
            { label: 'Applications received', value: statsLoading ? '—' : stats.total, hint: 'Across all of your roles' },
            { label: 'Awaiting review', value: statsLoading ? '—' : byStatus.pending ?? 0, hint: "Everything you haven't touched" },
            { label: 'Interviews & offers', value: statsLoading ? '—' : (byStatus.interview ?? 0) + (byStatus.offered ?? 0) + (byStatus.hired ?? 0), hint: 'The candidates moving forward' },
          ]}
        />

        <Panel
          title="Active postings"
          description="Manage everything from one place"
          action={<Link to="/jobs/manage" className="link">Manage all <ArrowRight size={14} aria-hidden="true" /></Link>}
          bodyClassName="border-t border-line"
        >
          {loading ? (
            <div className="flex flex-col gap-3 p-5 sm:p-6">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No jobs posted yet"
              description="Post your first role and applications will start landing."
              action={<Link to="/jobs/post" className={buttonClasses({ size: 'sm' })}><Plus aria-hidden="true" /> Post your first job</Link>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Role</th>
                    <th scope="col" className="hidden md:table-cell">Applicants</th>
                    <th scope="col" className="hidden sm:table-cell">Status</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <p className="font-semibold text-ink">{job.title}</p>
                        <p className="mt-0.5 text-[0.8125rem] text-ink-3">{[job.location, job.jobType, job.category].filter(Boolean).join(' · ')}</p>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className="inline-flex items-center gap-1.5 text-ink-2"><Users size={14} aria-hidden="true" />{job.applicationCount ?? 0}</span>
                      </td>
                      <td className="hidden sm:table-cell">
                        <StatusTag tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                      </td>
                      <td className="text-right">
                        <Button variant="brand-ghost" size="sm" onClick={() => openApplicants(job)} className="-mr-2">
                          View applicants <ArrowRight aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Recent applicants" bodyClassName="">
            {loading ? (
              <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
            ) : recentApplicants.length === 0 ? (
              <div className="flex items-center gap-3 px-5 pb-6 text-sm text-ink-3 sm:px-6">
                <UserPlus size={18} aria-hidden="true" /> No applications yet.
              </div>
            ) : (
              <ul className="pb-2">
                {recentApplicants.map((app) => (
                  <li key={app.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                    <Avatar user={app.applicant} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{app.applicant?.firstName} {app.applicant?.lastName}</p>
                      <p className="truncate text-[0.8125rem] text-ink-3">{app.job?.title || 'Job'} · {formatters.relativeTime(app.appliedAt)}</p>
                    </div>
                    <StatusTag status={app.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Messages"
            action={<Link to="/chat" className="link">Open <ArrowRight size={14} aria-hidden="true" /></Link>}
            bodyClassName=""
          >
            <ConversationPreviewList conversations={conversations} loading={loading} fallbackName="Candidate" />
          </Panel>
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
