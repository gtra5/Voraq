import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobForm from '../../components/jobs/JobForm';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import Seo from '../../components/Seo';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getJobById } from '../../services/jobService';

const EditJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJob = useCallback(async () => {
    try { const data = await getJobById(jobId); setJob(data); }
    catch (err) { setError(err.response?.data?.message || 'Job not found'); }
    finally { setLoading(false); }
  }, [jobId]);

  useEffect(() => { Promise.resolve().then(() => loadJob()); }, [loadJob]);

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-5">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-[32rem]" />
      </div>
    </DashboardLayout>
  );

  if (error || !job) return (
    <DashboardLayout>
      <PageHeader back={{ to: '/jobs/manage', label: 'Manage jobs' }} title="Job not found" />
      <div>
        <EmptyState
          icon={AlertCircle}
          title={error || 'Job not found'}
          description="It may have been deleted, or the link is wrong."
          action={<Link to="/jobs/manage" className={buttonClasses({ variant: 'secondary', size: 'sm' })}><ArrowLeft aria-hidden="true" /> Back to manage jobs</Link>}
        />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <Seo title="Edit Job" />
      <PageHeader back={{ to: '/jobs/manage', label: 'Manage jobs' }} title="Edit job" description={job.title} />
      <div className="max-w-5xl">
        <JobForm initialData={job} onSuccess={() => navigate('/jobs/manage')} onCancel={() => navigate('/jobs/manage')} />
      </div>
    </DashboardLayout>
  );
};

export default EditJob;
