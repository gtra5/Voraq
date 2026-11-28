import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobForm from '../../components/jobs/JobForm';
import PageHeader from '../../components/ui/PageHeader';
import Panel from '../../components/ui/Panel';
import StatusTag from '../../components/ui/StatusTag';
import Notice from '../../components/ui/Notice';
import Seo from '../../components/Seo';
import { useBilling } from '../../hooks/useBilling';
import { getMyJobs } from '../../services/jobService';

const PostJob = () => {
  const navigate = useNavigate();
  const { overview } = useBilling();
  const jobs = overview?.usage?.jobPost;
  const atLimit = Boolean(jobs && jobs.limit !== -1 && jobs.used >= jobs.limit && !overview.managedByParent);
  const [postings, setPostings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPostings = useCallback(async () => {
    try { const res = await getMyJobs({ page: 1, limit: 6 }); setPostings(res?.jobs || []); }
    catch { setPostings([]); } finally { setLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(loadPostings); }, [loadPostings]);

  return (
    <DashboardLayout>
      <Seo title="Post Job" />
      <PageHeader title="Post a new job" description="Fill in the details below to create a new job listing." />

      {atLimit && (
        <Notice tone="info" className="mb-6">
          {jobs.scope === 'lifetime'
            ? `You've used your free job post. `
            : `You've reached your plan's limit of ${jobs.limit} live job posts. `}
          <Link to="/billing/pricing" className="underline underline-offset-2 hover:no-underline">Choose a monthly or yearly plan</Link> to post more.
        </Notice>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="card p-5 sm:p-8">
          <JobForm onSuccess={() => navigate('/dashboard/employer')} onCancel={() => navigate('/dashboard/employer')} />
        </div>

        <Panel
          as="aside"
          title="Your postings"
          action={<Link to="/jobs/manage" className="link">Manage <ArrowRight size={14} aria-hidden="true" /></Link>}
          bodyClassName=""
          className="xl:sticky xl:top-8"
        >
          {loading ? (
            <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
          ) : postings.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-ink-3 sm:px-6">No postings yet. Your first one will show up here.</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {postings.map((job) => (
                <li key={job._id} className="px-5 py-3.5 sm:px-6">
                  <div className="flex items-center justify-between gap-2">
                    <StatusTag tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                    <span className="text-xs text-ink-3 tabular-nums">{job.applicationCount ?? 0} applications</span>
                  </div>
                  <p className="mt-2 truncate text-sm font-semibold text-ink">{job.title}</p>
                  <p className="truncate text-[0.8125rem] text-ink-3">{[job.location, job.jobType].filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </DashboardLayout>
  );
};

export default PostJob;
