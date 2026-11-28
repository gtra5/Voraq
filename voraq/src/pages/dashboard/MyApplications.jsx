import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, ClipboardList, SearchX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusTag from '../../components/ui/StatusTag';
import StatusTracker from '../../components/jobs/StatusTracker';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import FilterTabs from '../../components/ui/FilterTabs';
import StageTrack from '../../components/jobs/StageTrack';
import CompanyMark from '../../components/jobs/CompanyMark';
import EmptyState from '../../components/ui/EmptyState';
import Notice from '../../components/ui/Notice';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getMyApplications, withdrawApplication } from '../../services/applicationService';
import { formatters } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { useToastStore } from '../../stores/toastStore';

const PAGE_SIZE = 8;
const FILTERS = [
  { key: 'all', label: 'All' }, { key: 'active', label: 'In progress' },
  { key: 'interview', label: 'Interviews' }, { key: 'offer', label: 'Offers' },
  { key: 'rejected', label: 'Rejected' },
];
const inFilter = (status, filter) => {
  switch (filter) {
    case 'active': return ['pending','reviewed','shortlisted'].includes(status);
    case 'interview': return status === 'interview';
    case 'offer': return ['offered','hired'].includes(status);
    case 'rejected': return ['rejected','withdrawn'].includes(status);
    default: return true;
  }
};

const MyApplications = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [page, setPage] = useState(1);
  const [searchParams] = useSearchParams();
  // Dashboard pipeline stages link here pre-filtered (?filter=interview, …).
  const [filter, setFilter] = useState(() => (FILTERS.some((f) => f.key === searchParams.get('filter')) ? searchParams.get('filter') : 'all'));
  const [selectedApp, setSelectedApp] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [confirmWithdraw, setConfirmWithdraw] = useState(null);
  const [withdrawError, setWithdrawError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const { applications: list } = await getMyApplications({ page: 1, limit: 100 });
      setApplications(list || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load applications';
      setLoadError(message);
      setApplications([]);
      useToastStore.getState().toast.error(message);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(load); }, [load]);

  const handleWithdraw = async () => {
    if (!confirmWithdraw) return;
    setWithdrawing(true); setWithdrawError('');
    try {
      await withdrawApplication(confirmWithdraw);
      setApplications((prev) => prev.map((a) => a.id === confirmWithdraw ? { ...a, status: 'withdrawn' } : a));
      if (selectedApp?.id === confirmWithdraw) setSelectedApp((a) => ({ ...a, status: 'withdrawn' }));
      setConfirmWithdraw(null);
      toast.success('Application withdrawn');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to withdraw application';
      setWithdrawError(message);
      toast.error(message);
    } finally { setWithdrawing(false); }
  };

  const counts = {
    all: applications.length,
    active: applications.filter((a) => inFilter(a.status, 'active')).length,
    interview: applications.filter((a) => inFilter(a.status, 'interview')).length,
    offer: applications.filter((a) => inFilter(a.status, 'offer')).length,
    rejected: applications.filter((a) => inFilter(a.status, 'rejected')).length,
  };

  const filtered = applications.filter((a) => inFilter(a.status, filter));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filterOptions = FILTERS.map((f) => ({ ...f, count: counts[f.key] }));

  return (
    <DashboardLayout>
      <PageHeader
        title="My applications"
        description="Every role you've applied to, and where each one stands."
        actions={applications.length > 0 && <Link to="/jobs" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Find more roles <ArrowRight aria-hidden="true" /></Link>}
      />

      <FilterTabs
        label="Filter applications"
        options={filterOptions}
        value={filter}
        loading={loading}
        onChange={(key) => { setFilter(key); setPage(1); }}
      />

      {loading ? (
        <div className="divide-y divide-line" role="status" aria-label="Loading applications">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-5" aria-hidden="true">
              <div className="skeleton size-11 shrink-0 rounded-xl" />
              <div className="flex-1"><div className="skeleton h-4 w-2/5 rounded-full" /><div className="skeleton mt-2.5 h-3 w-1/4 rounded-full" /></div>
              <div className="skeleton hidden h-3 w-28 rounded-full sm:block" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={AlertCircle}
          title="Couldn't load your applications"
          description={loadError}
          action={<Button variant="secondary" size="sm" onClick={load}>Try again</Button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={filter === 'all' ? ClipboardList : SearchX}
          title={filter === 'all' ? 'No applications yet' : `No ${FILTERS.find((f) => f.key === filter)?.label.toLowerCase()} right now`}
          description={filter === 'all' ? 'When you apply to a role, it shows up here with every status change.' : 'Applications move between these groups as employers respond.'}
          action={filter === 'all'
            ? <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>Browse jobs <ArrowRight aria-hidden="true" /></Link>
            : <Button variant="secondary" size="sm" onClick={() => { setFilter('all'); setPage(1); }}>Show all applications</Button>}
        />
      ) : (
        <>
          <ul className="divide-y divide-line">
            {paged.map((app) => {
              const company = app.job?.employer?.company?.name;
              return (
                <li key={app.id}>
                  <button type="button" onClick={() => setSelectedApp(app)} className="group row-link w-full gap-4 py-4 text-left sm:py-5">
                    <CompanyMark name={company || app.job?.title} logoUrl={app.job?.employer?.company?.logo?.url} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] font-semibold text-ink">{app.job?.title || 'Job listing'}</span>
                      <span className="mt-0.5 block truncate text-[0.8125rem] text-ink-3">
                        {[company, app.job?.location, app.job?.jobType].filter(Boolean).join(' · ')}
                      </span>
                      <span className="mt-2 flex items-center gap-3 md:hidden">
                        <StageTrack status={app.status} className="w-24 shrink-0" />
                        <span className="text-xs text-ink-3">Applied {formatters.date(app.appliedAt, { year: undefined })}</span>
                      </span>
                    </span>
                    <span className="hidden w-36 shrink-0 md:block">
                      <StageTrack status={app.status} />
                      <span className="mt-1.5 block text-xs text-ink-3">Applied {formatters.date(app.appliedAt)}</span>
                    </span>
                    <span className="shrink-0 self-start pt-0.5 text-right md:w-28 md:self-center md:pt-0"><StatusTag plain status={app.status} /></span>
                    <ArrowRight size={16} className="hidden shrink-0 text-ink-3 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand-ink sm:block" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          {pages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-line-strong pt-4">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="-ml-4"><ArrowLeft aria-hidden="true" /> Previous</Button>
              <span className="text-[0.8125rem] text-ink-3 tabular-nums">Page {page} of {pages}</span>
              <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="-mr-4">Next <ArrowRight aria-hidden="true" /></Button>
            </nav>
          )}
        </>
      )}

      {selectedApp && (
        <Modal isOpen={!!selectedApp} onClose={() => setSelectedApp(null)} title={selectedApp.job?.title || 'Application'}>
          <div className="flex flex-col gap-6">
            <p className="-mt-2 text-sm text-ink-2">
              {[selectedApp.job?.employer?.company?.name, selectedApp.job?.location, selectedApp.job?.jobType].filter(Boolean).join(' · ')}
            </p>

            <div className="border-y border-line py-5">
              <StatusTracker status={selectedApp.status} />
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-[0.8125rem] text-ink-3">Status</dt>
                <dd className="mt-1"><StatusTag plain status={selectedApp.status} /></dd>
              </div>
              <div>
                <dt className="text-[0.8125rem] text-ink-3">Applied</dt>
                <dd className="mt-1 font-medium text-ink">{formatters.date(selectedApp.appliedAt)}</dd>
              </div>
            </dl>

            {selectedApp.employerNotes && (
              <div>
                <h3 className="text-[0.8125rem] text-ink-3">Feedback from the employer</h3>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-ink">{selectedApp.employerNotes}</p>
              </div>
            )}
            {selectedApp.coverLetter && (
              <div>
                <h3 className="text-[0.8125rem] text-ink-3">Your cover letter</h3>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-ink-2">{selectedApp.coverLetter}</p>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              {selectedApp.job?._id
                ? <Link to={`/jobs/${selectedApp.job._id}`} className="link text-sm">View the job listing <ArrowRight size={14} aria-hidden="true" /></Link>
                : <span />}
              {!['withdrawn','rejected','hired'].includes(selectedApp.status) && (
                <Button variant="danger-ghost" size="sm" onClick={() => setConfirmWithdraw(selectedApp.id)} className="-mr-3 self-start sm:self-auto">
                  Withdraw application
                </Button>
              )}
            </div>
            {withdrawError && <Notice>{withdrawError}</Notice>}
          </div>
        </Modal>
      )}

      <Modal isOpen={!!confirmWithdraw} onClose={() => setConfirmWithdraw(null)} title="Withdraw this application?" size="sm">
        <p className="text-sm text-ink-2">This can’t be undone. You won’t be able to apply to this role again.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmWithdraw(null)}>Keep application</Button>
          <Button variant="danger" loading={withdrawing} onClick={handleWithdraw}>Withdraw</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default MyApplications;
