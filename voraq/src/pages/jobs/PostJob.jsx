import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobForm from '../../components/jobs/JobForm';
import PageHeader from '../../components/ui/PageHeader';
import Section from '../../components/ui/Section';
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
      <PageHeader title="Post a job" description="Fill in the role, then post. You can edit or close it any time." />

      {atLimit && (
        <Notice tone="info" className="mb-8">
          {jobs.scope === 'lifetime'
            ? `You've used your free job post. `
            : `You've reached your plan's limit of ${jobs.limit} live job posts. `}
          <Link to="/billing/pricing" className="underline underline-offset-2 hover:no-underline">Choose a monthly or yearly plan</Link> to post more.
        </Notice>
      )}

      {jobs && jobs.limit !== 0 && jobs.limit !== -1 && (
        <p className="mb-6 text-[0.8125rem] text-ink-3 xl:hidden">
          <span className="font-semibold text-ink tabular-nums">{jobs.used} of {jobs.limit}</span> job posts used{jobs.resets ? ' this month' : ''} · <Link to="/billing/pricing" className="link">Plans</Link>
        </p>
      )}

      <div className="grid items-start gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <JobForm onSuccess={() => navigate('/dashboard/employer')} onCancel={() => navigate('/dashboard/employer')} />

        <aside className="hidden min-w-0 flex-col gap-10 xl:sticky xl:top-8 xl:flex">
          {jobs && jobs.limit !== 0 && (
            <div className="board">
              <div className="tile p-5">
                <p className="text-[0.8125rem] text-ink-3">Job posts{jobs.resets ? ' this month' : ''}</p>
                <p className="mt-1 text-[1.0625rem] font-semibold text-ink tabular-nums">{jobs.limit === -1 ? `${jobs.used} · unlimited` : `${jobs.used} of ${jobs.limit} used`}</p>
                {jobs.limit !== -1 && (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-label="Job posts used" aria-valuemin={0} aria-valuemax={jobs.limit} aria-valuenow={jobs.used}>
                    <div className={`h-full rounded-full ${jobs.used >= jobs.limit ? 'bg-danger' : 'bg-ink'}`} style={{ width: `${Math.min(100, Math.round((jobs.used / Math.max(jobs.limit, 1)) * 100))}%` }} />
                  </div>
                )}
              </div>
            </div>
          )}

          <Section title="Your postings" action={<Link to="/jobs/manage" className="link">Manage <ArrowRight size={14} aria-hidden="true" /></Link>}>
            {loading ? (
              <div className="flex flex-col gap-2 py-3" aria-hidden="true">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
            ) : postings.length === 0 ? (
              <p className="py-4 text-sm text-ink-3">Your first posting will show up here.</p>
            ) : (
              <ul className="divide-y divide-line">
                {postings.map((job) => (
                  <li key={job._id}>
                    <Link to={`/jobs/${job._id}/applicants`} className="row-link items-start gap-3 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{job.title}</span>
                        <span className="block truncate text-[0.8125rem] text-ink-3 tabular-nums">{job.applicationCount ?? job.applicantCount ?? 0} applicants</span>
                      </span>
                      <StatusTag plain tone={job.isActive ? 'success' : 'neutral'}>{job.isActive ? 'Active' : 'Closed'}</StatusTag>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </aside>
      </div>
    </DashboardLayout>
  );
};

export default PostJob;
