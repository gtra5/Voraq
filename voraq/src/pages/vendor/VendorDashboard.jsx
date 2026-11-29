import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, UserPlus, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageHeader from '../../components/ui/PageHeader';
import Section from '../../components/ui/Section';
import { formatters } from '../../utils/formatters';
import StatusTag from '../../components/ui/StatusTag';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Notice from '../../components/ui/Notice';
import Seo from '../../components/Seo';
import { createClient, createSubmission, getClients, getSubmissions } from '../../services/vendorService';
import { useBilling } from '../../hooks/useBilling';

const SUBMISSION_TONE = { submitted: 'info', shortlisted: 'brand', rejected: 'danger' };
const errorText = (err, fallback) => err.response?.data?.message || fallback;

const AddClientModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({ companyName: '', email: '', firstName: '', lastName: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try { await createClient(form); onCreated(); onClose(); }
    catch (err) { setError(errorText(err, 'Could not create the client account.')); setSaving(false); }
  };

  return (
    <Modal isOpen onClose={onClose} title="Add a client account">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Input label="Client company" value={form.companyName} onChange={set('companyName')} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Contact first name" value={form.firstName} onChange={set('firstName')} />
          <Input label="Contact last name" value={form.lastName} onChange={set('lastName')} />
        </div>
        <Input label="Contact email" type="email" value={form.email} onChange={set('email')} required />
        <Input label="Temporary password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')}
          helperText="At least 8 characters. Share it with the client; they sign in with their email and this password." required />
        {error && <Notice>{error}</Notice>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Create client</Button>
        </div>
      </form>
    </Modal>
  );
};

const SubmitCandidateModal = ({ clients, onClose, onCreated }) => {
  const [form, setForm] = useState({ clientId: clients[0]?._id || '', firstName: '', lastName: '', email: '', phone: '', headline: '', resumeUrl: '', notes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { clientId, notes, ...candidate } = form;
      await createSubmission({ clientId, notes, candidate });
      onCreated();
      onClose();
    } catch (err) {
      setError(errorText(err, 'Could not submit the candidate.'));
      setSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Submit a candidate" size="lg">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="sub-client" className="field-label">Client</label>
          <select id="sub-client" className="field" value={form.clientId} onChange={set('clientId')} required>
            {clients.map((c) => <option key={c._id} value={c._id}>{c.company?.name || c.email}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" value={form.firstName} onChange={set('firstName')} required />
          <Input label="Last name" value={form.lastName} onChange={set('lastName')} required />
          <Input label="Email" type="email" value={form.email} onChange={set('email')} required />
          <Input label="Phone" type="tel" value={form.phone} onChange={set('phone')} />
        </div>
        <Input label="Headline" value={form.headline} onChange={set('headline')} placeholder="e.g. Senior ICU nurse, 8 years" />
        <Input label="Resume link" type="url" value={form.resumeUrl} onChange={set('resumeUrl')} placeholder="https://…" />
        <div>
          <label htmlFor="sub-notes" className="field-label">Notes for the client</label>
          <textarea id="sub-notes" className="field" rows={3} maxLength={1000} value={form.notes} onChange={set('notes')} />
        </div>
        {error && <Notice>{error}</Notice>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Submit candidate</Button>
        </div>
      </form>
    </Modal>
  );
};

const VendorDashboard = () => {
  const { overview } = useBilling();
  const [clients, setClients] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'client' | 'candidate'

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([getClients(), getSubmissions()]);
      setClients(c);
      setSubmissions(s);
      setError('');
    } catch (err) {
      setError(errorText(err, 'Could not load your portal.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { Promise.resolve().then(load); }, [load]);

  const stats = useMemo(() => [
    { label: 'Clients', value: clients.length, hint: overview?.usage?.subAccount?.limit > 0 ? `of ${overview.usage.subAccount.limit} on your plan` : undefined },
    { label: 'Submissions, all time', value: submissions.length },
    { label: 'Shortlisted', value: submissions.filter((s) => s.status === 'shortlisted').length },
    { label: 'Submitted this month', value: overview?.usage?.candidateSubmission?.used ?? '–', hint: overview?.usage?.candidateSubmission?.limit === -1 ? 'Unlimited on your plan' : overview?.usage?.candidateSubmission?.limit > 0 ? `of ${overview.usage.candidateSubmission.limit}` : undefined },
  ], [clients, submissions, overview]);

  return (
    <DashboardLayout>
      <Seo title="Vendor portal" />
      <PageHeader
        title="Vendor portal"
        description="Your client accounts, and the candidates you’ve sent them."
        actions={(
          <>
            <Button variant="secondary" onClick={() => setModal('client')}><UserPlus aria-hidden="true" /> Add client</Button>
            <Button onClick={() => setModal('candidate')} disabled={clients.length === 0}><Plus aria-hidden="true" /> Submit candidate</Button>
          </>
        )}
      />
      {error && <Notice className="mb-6">{error}</Notice>}

      <dl className="board grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="tile px-5 py-4 sm:px-6 sm:py-5">
            <dt className="text-[0.8125rem] text-ink-3">{st.label}</dt>
            <dd className="mt-1.5 font-display text-[1.5rem] leading-none text-ink tabular-nums">
              {loading ? <span className="skeleton block h-6 w-10" aria-label="Loading" /> : st.value}
            </dd>
            {st.hint && <dd className="mt-1.5 text-[0.8125rem] text-ink-3">{st.hint}</dd>}
          </div>
        ))}
      </dl>

      <div className="mt-12 grid items-start gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        <Section
          title="Clients"
          count={loading ? null : clients.length}
          description="Their usage is covered by your plan."
          action={<button type="button" onClick={() => setModal('client')} className="link">Add <Plus size={14} aria-hidden="true" /></button>}
        >
          {loading ? (
            <div className="flex flex-col gap-2 py-3" aria-hidden="true">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
          ) : clients.length === 0 ? (
            <EmptyState icon={Building2} compact title="No clients yet" description="Create a client account before you submit candidates." action={<Button size="sm" onClick={() => setModal('client')}>Add client</Button>} />
          ) : (
            <ul className="divide-y divide-line">
              {clients.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{c.company?.name || 'Client'}</p>
                    <p className="truncate text-[0.8125rem] text-ink-3">{c.email}</p>
                  </div>
                  <StatusTag plain tone={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'Active' : 'Inactive'}</StatusTag>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Candidate submissions" count={loading ? null : submissions.length}>
          {loading ? (
            <div className="flex flex-col gap-2 py-3" aria-hidden="true">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
          ) : submissions.length === 0 ? (
            <EmptyState icon={Users} compact title="No submissions yet" description="Candidates you send to your clients are tracked here." />
          ) : (
            <ul className="divide-y divide-line">
              {submissions.map((sub) => (
                <li key={sub._id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_6rem_7rem] sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{sub.candidate.firstName} {sub.candidate.lastName}</p>
                    <p className="truncate text-[0.8125rem] text-ink-3">{sub.candidate.headline || sub.candidate.email}</p>
                    <p className="mt-1 truncate text-[0.8125rem] text-ink-3 sm:hidden">
                      {sub.client?.company?.name || sub.client?.email} · Sent {formatters.date(sub.createdAt, { year: undefined })}
                    </p>
                  </div>
                  <p className="hidden truncate text-[0.8125rem] text-ink-2 sm:block">{sub.client?.company?.name || sub.client?.email}{sub.job?.title ? ` · ${sub.job.title}` : ''}</p>
                  <p className="hidden text-[0.8125rem] text-ink-3 sm:block">{formatters.date(sub.createdAt, { year: undefined })}</p>
                  <p className="row-start-1 col-start-2 sm:row-auto sm:col-auto"><StatusTag plain tone={SUBMISSION_TONE[sub.status] || 'neutral'}>{sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}</StatusTag></p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <p className="mt-12 text-[0.8125rem] text-ink-3">Need more clients or submissions? <Link to="/billing/pricing" className="link">See plans</Link></p>

      {modal === 'client' && <AddClientModal onClose={() => setModal(null)} onCreated={load} />}
      {modal === 'candidate' && <SubmitCandidateModal clients={clients} onClose={() => setModal(null)} onCreated={load} />}
    </DashboardLayout>
  );
};

export default VendorDashboard;
