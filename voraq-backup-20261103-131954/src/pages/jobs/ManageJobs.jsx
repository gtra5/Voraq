import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Edit, EyeOff, Plus, Trash2, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import StatusTag from '../../components/ui/StatusTag';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getMyJobs, deleteJob, closeJob } from '../../services/jobService';
import { formatters } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const ManageJobs = () => {
  const navigate = useNavigate();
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

  const postButton = <Link to="/jobs/post" className={buttonClasses()}><Plus aria-hidden="true" /> Post new job</Link>;

  return (
    <DashboardLayout>
      <PageHeader title="Manage jobs" description="View and manage your job postings" actions={postButton} />

      {loading ? (
        <div className="flex flex-col gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-36 rounded-3xl" />)}</div>
      ) : jobs.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Briefcase}
            title="No jobs posted yet"
            description="Start by posting your first job listing"
            action={<Link to="/jobs/post" className={buttonClasses({ size: 'sm' })}><Plus aria-hidden="true" /> Post your first job</Link>}
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {jobs.map((job) => (
            <li key={job._id} className="card flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 className="text-lg font-semibold text-ink">{job.title}</h2>
                  <StatusTag tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                </div>
                <p className="mt-1 text-sm text-ink-2">{[job.location, job.jobType, job.category].filter(Boolean).join(' · ')}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-ink-3">
                  {job.salary && (job.salary.min || job.salary.max) && (
                    <span className="font-medium text-ink tabular-nums">{formatters.salaryRange(job.salary.min, job.salary.max, job.salary.currency)}</span>
                  )}
                  <span className="inline-flex items-center gap-1.5"><Users size={14} aria-hidden="true" /> {job.applicantCount || 0} applicants</span>
                  <span>Posted {formatters.relativeTime(job.createdAt)}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                <Button variant="secondary" size="sm" onClick={() => navigate(`/jobs/${job._id}/applicants`)}><Users aria-hidden="true" /> Applicants</Button>
                <Button variant="secondary" size="sm" onClick={() => navigate(`/jobs/${job._id}/edit`)}><Edit aria-hidden="true" /> Edit</Button>
                {job.isActive && <Button variant="ghost" size="sm" onClick={() => setCloseModal({ open: true, jobId: job._id })}><EyeOff aria-hidden="true" /> Close</Button>}
                <Button variant="danger-ghost" size="sm" onClick={() => setDeleteModal({ open: true, jobId: job._id })}>
                  <Trash2 aria-hidden="true" /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, jobId: null })} title="Delete job?" size="sm">
        <p className="text-sm text-ink-2">Are you sure you want to delete this job? This action cannot be undone.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal({ open: false, jobId: null })}>Cancel</Button>
          <Button variant="danger" loading={busy} onClick={handleDelete}>Delete job</Button>
        </div>
      </Modal>

      <Modal isOpen={closeModal.open} onClose={() => setCloseModal({ open: false, jobId: null })} title="Close job?" size="sm">
        <p className="text-sm text-ink-2">This job will no longer be visible to job seekers, but existing applications are preserved.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCloseModal({ open: false, jobId: null })}>Cancel</Button>
          <Button loading={busy} onClick={handleCloseJob}>Close job</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageJobs;
