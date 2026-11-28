import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Briefcase, AlertCircle, ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import JobRowCard from '../../components/jobs/JobRowCard';
import StatusTag from '../../components/ui/StatusTag';
import Panel from '../../components/ui/Panel';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { buttonClasses } from '../../components/ui/buttonStyles';
import ConversationPreviewList from '../../components/chat/ConversationPreviewList';
import { getJobs } from '../../services/jobService';
import { getExternalJobs } from '../../services/externalJobService';
import { getMyApplications } from '../../services/applicationService';
import { getMyConversations } from '../../services/chatService';
import { useAuth } from '../../hooks/useAuth';
import { formatters } from '../../utils/formatters';

const JobseekerDashboard = () => {
  const { user } = useAuth();
  const name = user?.firstName || user?.email?.split('@')[0] || 'there';
  const isJobseeker = user?.role !== 'employer';
  const profile = user?.profile || {};
  const professions = user?.professions || [];
  const initial = (user?.firstName?.[0] || user?.email?.[0] || '?').toUpperCase();

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const todayLabel = formatters.date(now, { weekday: 'long', month: 'long', day: 'numeric', year: undefined });

  const strengthChecks = [
    { key: 'name', done: Boolean(user?.firstName && user?.lastName) },
    { key: 'headline', done: Boolean(profile.headline) },
    { key: 'skills', done: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { key: 'professions', done: professions.length > 0 },
    { key: 'resume', done: Boolean(profile.resume?.url) },
    { key: 'phone', done: Boolean(user?.phone) },
  ];
  const doneCount = strengthChecks.filter((c) => c.done).length;
  const strength = Math.round((doneCount / strengthChecks.length) * 100);
  const missingCount = strengthChecks.length - doneCount;

  const [recentApps, setRecentApps] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const [appsRes, convos] = await Promise.all([
        getMyApplications({ page: 1, limit: 100 }).catch(() => null),
        getMyConversations({ limit: 5 }).catch(() => []),
      ]);
      const apps = appsRes?.applications || [];
      setRecentApps(apps.slice(0, 5));
      setConversations(convos || []);
    } finally { setSummaryLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(() => loadDashboard()); }, [loadDashboard]);

  const professionsKey = professions.join(',');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadJobs = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const params = { limit: 6, ...(professionsKey && { professions: professionsKey }) };
      const [internal, external] = await Promise.all([getJobs(params), getExternalJobs(params).catch(() => null)]);
      const seen = new Set();
      const merged = [...(internal.jobs || []), ...(external?.jobs || [])].filter((job) => {
        const key = job._id || `${job.source}:${job.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setJobs(merged.slice(0, 6));
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load jobs');
      setJobs([]);
    } finally { setLoading(false); }
  }, [professionsKey]);

  useEffect(() => { Promise.resolve().then(() => loadJobs()); }, [loadJobs]);

  return (
    <DashboardLayout>
      <PageHeader
        title={`${greeting}, ${name}`}
        description={profile.headline ? `You're building toward ${profile.headline}.` : 'Welcome back. Add a headline to your profile.'}
      >
        <p className="mt-1 text-sm text-ink-3">{todayLabel}</p>
      </PageHeader>

      <div className="flex flex-col gap-6">
        {isJobseeker && (
          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="size-12 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-semibold text-brand-ink" aria-hidden="true">{initial}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  Profile {strength}% complete
                  {strength === 100 && <CheckCircle2 size={16} className="text-success" aria-hidden="true" />}
                </p>
                <div
                  className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sunken"
                  role="progressbar"
                  aria-valuenow={strength}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completeness"
                >
                  <div className={`h-full rounded-full ${strength === 100 ? 'bg-success' : 'bg-brand'}`} style={{ width: `${strength}%` }} />
                </div>
                <p className="mt-2 text-[0.8125rem] text-ink-2">
                  {strength === 100 ? 'Your profile is complete.' : `${missingCount} step${missingCount !== 1 ? 's' : ''} left to a stronger profile.`}
                </p>
              </div>
            </div>
            <Link
              to="/profile/settings"
              className={buttonClasses({ variant: strength === 100 ? 'secondary' : 'primary', size: 'sm', className: 'self-start sm:self-center' })}
            >
              {strength === 100 ? 'Review profile' : 'Complete profile'}
            </Link>
          </div>
        )}

        <Panel
          title={professionsKey ? 'Recommended for you' : 'Latest jobs'}
          description={professionsKey ? `Matched to ${professionsKey.split(',').slice(0, 3).join(', ')}` : 'Fresh openings from employers'}
          action={<Link to="/jobs" className="link">View all <ArrowRight size={14} aria-hidden="true" /></Link>}
          bodyClassName="border-t border-line"
        >
          {loading ? (
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-14" />)}
            </div>
          ) : loadError ? (
            <EmptyState
              compact
              icon={AlertCircle}
              title="Couldn't load recommendations"
              description={loadError}
              action={<Button variant="secondary" size="sm" onClick={loadJobs}>Try again</Button>}
            />
          ) : jobs.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No recommended jobs yet"
              description="Broaden your professions or explore everything."
              action={<Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Explore all jobs <ArrowRight aria-hidden="true" /></Link>}
            />
          ) : (
            <div className="divide-y divide-line">
              {jobs.map((job) => <JobRowCard key={job._id || `${job.source}:${job.id}`} job={job} />)}
            </div>
          )}
        </Panel>

        <div className="grid gap-6 lg:grid-cols-3">
          <Panel
            className="lg:col-span-2"
            title="Your applications"
            description="The latest status from every role you've applied to"
            action={<Link to="/dashboard/applications" className="link">View all <ArrowRight size={14} aria-hidden="true" /></Link>}
            bodyClassName="border-t border-line"
          >
            {summaryLoading ? (
              <div className="flex flex-col gap-3 p-5 sm:p-6">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-10" />)}
              </div>
            ) : recentApps.length === 0 ? (
              <EmptyState
                compact
                icon={ClipboardList}
                title="No applications yet"
                description="Browse the latest roles and send your first application."
                action={<Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Find your first role <ArrowRight aria-hidden="true" /></Link>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr><th scope="col">Role</th><th scope="col" className="hidden sm:table-cell">Company</th><th scope="col">Status</th></tr>
                  </thead>
                  <tbody>
                    {recentApps.map((app) => (
                      <tr key={app.id}>
                        <td className="font-medium text-ink">
                          {app.job?.title || 'Application'}
                          <span className="mt-0.5 block text-[0.8125rem] font-normal text-ink-3 sm:hidden">{app.job?.employer?.company?.name}</span>
                        </td>
                        <td className="hidden text-ink-2 sm:table-cell">{app.job?.employer?.company?.name || '—'}</td>
                        <td><StatusTag status={app.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel
            title="Messages"
            action={<Link to="/chat" className="link">Open <ArrowRight size={14} aria-hidden="true" /></Link>}
            bodyClassName=""
          >
            <ConversationPreviewList conversations={conversations} loading={summaryLoading} fallbackName="Employer" />
          </Panel>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobseekerDashboard;
