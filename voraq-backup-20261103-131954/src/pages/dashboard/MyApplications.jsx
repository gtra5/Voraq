import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, ClipboardList, MapPin, SearchX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusTag from '../../components/ui/StatusTag';
import StatusTracker from '../../components/jobs/StatusTracker';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import StatStrip from '../../components/ui/StatStrip';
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
  const [filter, setFilter] = useState('all');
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

  return (
    <DashboardLayout>
      <PageHeader title="My applications" description="Track every application you have sent." />

      <div className="flex flex-col gap-6">
        <StatStrip
          loading={loading}
          items={[
            { label: 'Total sent', value: counts.all, hint: 'Includes every status' },
            { label: 'In progress', value: counts.active, hint: 'Still being considered' },
            { label: 'Interviews', value: counts.interview, hint: 'Booked or upcoming' },
            { label: 'Offers & hires', value: counts.offer, hint: "You're in, congrats" },
          ]}
        />

        <div className="card overflow-hidden">
          <fieldset className="flex gap-1 overflow-x-auto border-b border-line px-3 py-3 sm:px-4">
            <legend className="sr-only">Filter applications</legend>
            {FILTERS.map((f) => {
              const checked = filter === f.key;
              return (
                <label
                  key={f.key}
                  className={`relative flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                    checked ? 'bg-navy text-white dark:bg-ink dark:text-paper' : 'text-ink-2 hover:bg-sunken hover:text-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="app-filter"
                    className="sr-only"
                    checked={checked}
                    onChange={() => { setFilter(f.key); setPage(1); }}
                  />
                  {f.label}
                  <span className={`text-xs tabular-nums ${checked ? 'opacity-70' : 'text-ink-3'}`}>{loading ? '–' : counts[f.key]}</span>
                </label>
              );
            })}
          </fieldset>

          {loading ? (
            <div className="flex flex-col gap-3 p-5 sm:p-6">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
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
              title={filter === 'all' ? 'No applications yet' : 'Nothing here yet'}
              description={filter === 'all' ? 'Browse open roles and send your first application.' : 'Nothing matches this filter.'}
              action={filter === 'all'
                ? <Link to="/jobs" className={buttonClasses({ size: 'sm' })}>Browse jobs <ArrowRight aria-hidden="true" /></Link>
                : <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>Show all applications</Button>}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Role</th>
                      <th scope="col" className="hidden md:table-cell">Company</th>
                      <th scope="col" className="hidden sm:table-cell">Applied</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((app) => (
                      <tr key={app.id} onClick={() => setSelectedApp(app)} className="cursor-pointer transition-colors hover:bg-sunken/60">
                        <td>
                          <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedApp(app); }} className="rounded-sm text-left font-semibold text-ink hover:text-brand-ink">
                            {app.job?.title || 'Job listing'}
                          </button>
                          <p className="mt-0.5 text-[0.8125rem] text-ink-3">
                            {app.job?.employer?.company?.name && <span className="md:hidden">{app.job.employer.company.name} · </span>}
                            {[app.job?.jobType, app.job?.location].filter(Boolean).join(' · ')}
                          </p>
                        </td>
                        <td className="hidden text-ink-2 md:table-cell">{app.job?.employer?.company?.name || '—'}</td>
                        <td className="hidden whitespace-nowrap text-ink-2 sm:table-cell">{formatters.date(app.appliedAt)}</td>
                        <td><StatusTag status={app.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pages > 1 && (
                <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
                  <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ArrowLeft aria-hidden="true" /> Previous</Button>
                  <span className="text-sm text-ink-3 tabular-nums">Page {page} of {pages}</span>
                  <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next <ArrowRight aria-hidden="true" /></Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {selectedApp && (
        <Modal isOpen={!!selectedApp} onClose={() => setSelectedApp(null)} title={selectedApp.job?.title || 'Application'}>
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusTag status={selectedApp.status} />
              <span className="text-sm text-ink-3">Applied {formatters.date(selectedApp.appliedAt)}</span>
            </div>

            <div className="rounded-2xl bg-sunken/70 px-3 pt-4 pb-3">
              <StatusTracker status={selectedApp.status} />
            </div>

            {(selectedApp.job?.location || selectedApp.job?.jobType) && (
              <dl className="grid grid-cols-2 gap-4">
                {selectedApp.job?.location && (
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Location</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-sm text-ink"><MapPin size={14} className="text-ink-3" aria-hidden="true" /> {selectedApp.job.location}</dd>
                  </div>
                )}
                {selectedApp.job?.jobType && (
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Role type</dt>
                    <dd className="mt-1 text-sm text-ink">{selectedApp.job.jobType}</dd>
                  </div>
                )}
              </dl>
            )}

            {selectedApp.coverLetter && (
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Cover letter</p>
                <p className="mt-1.5 text-sm whitespace-pre-line text-ink-2">{selectedApp.coverLetter}</p>
              </div>
            )}
            {selectedApp.employerNotes && (
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">Feedback</p>
                <p className="mt-1.5 text-sm whitespace-pre-line text-ink-2">{selectedApp.employerNotes}</p>
              </div>
            )}

            {!['withdrawn','rejected','hired'].includes(selectedApp.status) && (
              <div className="flex flex-col gap-3 border-t border-line pt-5">
                {withdrawError && <Notice>{withdrawError}</Notice>}
                <Button variant="danger-ghost" size="sm" onClick={() => setConfirmWithdraw(selectedApp.id)} className="-ml-4 self-start">
                  Withdraw application
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      <Modal isOpen={!!confirmWithdraw} onClose={() => setConfirmWithdraw(null)} title="Withdraw application?" size="sm">
        <p className="text-sm text-ink-2">This cannot be undone. You won't be able to reapply for this position.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmWithdraw(null)}>Cancel</Button>
          <Button variant="danger" loading={withdrawing} onClick={handleWithdraw}>Withdraw</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default MyApplications;
