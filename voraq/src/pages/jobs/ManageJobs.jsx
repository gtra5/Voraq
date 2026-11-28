import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Edit, EyeOff, Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import FilterTabs from '../../components/ui/FilterTabs';
import StatusTag from '../../components/ui/StatusTag';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getMyJobs, deleteJob, closeJob } from '../../services/jobService';
import { formatters } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const ManageJobs = () => {
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, jobId: null });
  const [closeModal, setCloseModal] = useState({ open: false, jobId: null });

  const loadJobs = useCallback(async () => {
    try { setLoading(true); const data = await getMyJobs(); setJobs(data.jobs || []); }
    catch { toast.error('Failed to load jobs'); } finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { Promise.resolve().then(() => loadJobs()); }, [loadJobs]);

  const handleDelete = async () => {
    setBusy(true);
    try { await deleteJob(deleteModal.jobId); toast.success('Job deleted'); setDeleteModal({ open: false, jobId: null }); loadJobs(); }
    catch { toast.error('Failed to delete job'); }
    finally { setBusy(false); }
  };

  const handleCloseJob = async () => {
    setBusy(true);
    try { await closeJob(closeModal.jobId); toast.success('Job closed'); setCloseModal({ open: false, jobId: null }); loadJobs(); }
    catch { toast.error('Failed to close job'); }
    finally { setBusy(false); }
  };

  const [filter, setFilter] = useState('all');
  const applicantsOf = (job) => job.applicationCount ?? job.applicantCount ?? 0;
  const maxApplicants = Math.max(1, ...jobs.map(applicantsOf));
  const tests = { all: () => true, active: (j) => j.isActive, closed: (j) => !j.isActive };
  const filtered = jobs.filter(tests[filter]);
  const options = [
    { key: 'all', label: 'All', count: jobs.length },
    { key: 'active', label: 'Active', count: jobs.filter(tests.active).length },
    { key: 'closed', label: 'Closed', count: jobs.filter(tests.closed).length },
  ];
  const iconBtn = 'flex size-9 items-center justify-center rounded-full text-ink-3 transition-colors';

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage jobs"
        description="Every role you've posted, with its applicants and status."
        actions={<Link to="/jobs/post" className={buttonClasses({ variant: 'ink' })}><Plus aria-hidden="true" /> Post a job</Link>}
      />

      {loading ? (
        <div className="divide-y divide-line" role="status" aria-label="Loading jobs">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-6 py-5" aria-hidden="true">
              <div className="flex-1"><div className="skeleton h-4 w-2/5 rounded-full" /><div className="skeleton mt-2.5 h-3 w-1/3 rounded-full" /></div>
              <div className="skeleton hidden h-3 w-28 rounded-full md:block" />
              <div className="skeleton h-9 w-28 rounded-full" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Post your first role. Applicants will collect here, ready to review."
          action={<Link to="/jobs/post" className={buttonClasses({ variant: 'ink', size: 'sm' })}><Plus aria-hidden="true" /> Post your first job</Link>}
        />
      ) : (
        <>
          <FilterTabs label="Filter jobs" options={options} value={filter} onChange={setFilter} />
          {filtered.length === 0 ? (
            <p className="py-8 text-sm text-ink-3">No {filter} jobs.</p>
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((job) => {
                const count = applicantsOf(job);
                return (
                  <li key={job._id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5 md:flex-nowrap">
                    <Link to={`/jobs/${job._id}/applicants`} className="group row-link min-w-0 basis-full py-0 md:flex-1 md:basis-auto">
                      <span className="min-w-0">
                        <span className="block truncate text-[0.9375rem] font-semibold text-ink">{job.title}</span>
                        <span className="mt-0.5 block truncate text-[0.8125rem] text-ink-3">
                          {[job.location, job.jobType, job.category, job.createdAt && `Posted ${formatters.relativeTime(job.createdAt)}`].filter(Boolean).join(' · ')}
                        </span>
                        {job.salary && (job.salary.min || job.salary.max) && (
                          <span className="mt-1 block text-[0.8125rem] font-medium text-ink tabular-nums">{formatters.salaryRange(job.salary.min, job.salary.max, job.salary.currency)}</span>
                        )}
                      </span>
                    </Link>
                    <div className="w-28 shrink-0 sm:w-32">
                      <p className="text-[0.8125rem] text-ink-2 tabular-nums"><span className="font-semibold text-ink">{count}</span> applicant{count === 1 ? '' : 's'}</p>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                        <div className="h-full rounded-full bg-ink/70" style={{ width: `${Math.round((count / maxApplicants) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="w-16 shrink-0">
                      <StatusTag plain tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                    </div>
                    <div className="ml-auto flex shrink-0 items-center gap-0.5">
                      <Link to={`/jobs/${job._id}/applicants`} className="link mr-2 hidden text-[0.8125rem] sm:inline-flex">Applicants <ArrowRight size={14} aria-hidden="true" /></Link>
                      <Link to={`/jobs/${job._id}/edit`} aria-label={`Edit ${job.title}`} title="Edit" className={`${iconBtn} hover:bg-sunken hover:text-ink`}><Edit size={16} aria-hidden="true" /></Link>
                      {job.isActive && (
                        <button type="button" onClick={() => setCloseModal({ open: true, jobId: job._id })} aria-label={`Close ${job.title}`} title="Close to new applicants" className={`${iconBtn} hover:bg-sunken hover:text-ink`}>
                          <EyeOff size={16} aria-hidden="true" />
                        </button>
                      )}
                      <button type="button" onClick={() => setDeleteModal({ open: true, jobId: job._id })} aria-label={`Delete ${job.title}`} title="Delete" className={`${iconBtn} hover:bg-danger-soft hover:text-danger`}>
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, jobId: null })} title="Delete this job?" size="sm">
        <p className="text-sm text-ink-2">The listing will be permanently deleted. This can’t be undone.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal({ open: false, jobId: null })}>Cancel</Button>
          <Button variant="danger" loading={busy} onClick={handleDelete}>Delete job</Button>
        </div>
      </Modal>

      <Modal isOpen={closeModal.open} onClose={() => setCloseModal({ open: false, jobId: null })} title="Close this job?" size="sm">
        <p className="text-sm text-ink-2">Job seekers won’t see it any more. Applications you’ve already received stay here.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCloseModal({ open: false, jobId: null })}>Cancel</Button>
          <Button variant="ink" loading={busy} onClick={handleCloseJob}>Close job</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageJobs;
