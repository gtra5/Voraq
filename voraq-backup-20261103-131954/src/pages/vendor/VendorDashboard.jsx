import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, UserPlus, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageHeader from '../../components/ui/PageHeader';
import Panel from '../../components/ui/Panel';
import StatStrip from '../../components/ui/StatStrip';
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
          helperText="At least 8 characters. Share it with the client; they sign in with an emailed code." required />
        {error && <Notice>{error}</Notice>}
        <div className="flex justify-end gap-2">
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
        <div className="flex justify-end gap-2">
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
    { label: 'Submissions', value: submissions.length },
    { label: 'Shortlisted', value: submissions.filter((s) => s.status === 'shortlisted').length },
    { label: 'Submitted this month', value: overview?.usage?.candidateSubmission?.used ?? '–', hint: overview?.usage?.candidateSubmission?.limit === -1 ? 'Unlimited' : undefined },
  ], [clients, submissions, overview]);

  return (
    <DashboardLayout>
      <Seo title="Vendor portal" />
      <PageHeader
        title="Vendor portal"
        description="Manage your client accounts and send them candidates."
        actions={(
          <>
            <Button variant="secondary" onClick={() => setModal('client')}><UserPlus /> Add client</Button>
            <Button onClick={() => setModal('candidate')} disabled={clients.length === 0}><Plus /> Submit candidate</Button>
          </>
        )}
      />
      {error && <Notice className="mb-6">{error}</Notice>}
      <StatStrip items={stats} loading={loading} />

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <Panel title="Clients" description="Their usage is covered by your plan.">
          {clients.length === 0 && !loading ? (
            <EmptyState icon={Building2} title="No clients yet" description="Create a client account to start submitting candidates." compact
              action={<Button size="sm" onClick={() => setModal('client')}>Add client</Button>} />
          ) : (
            <ul className="divide-y divide-line">
              {clients.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{c.company?.name || 'Client'}</p>
                    <p className="truncate text-[0.8125rem] text-ink-3">{c.email}</p>
                  </div>
                  <StatusTag tone={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'Active' : 'Inactive'}</StatusTag>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Candidate submissions" bodyClassName="pb-2">
          {submissions.length === 0 && !loading ? (
            <EmptyState icon={Users} title="No submissions yet" description="Candidates you send to your clients will be tracked here." compact />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead>
                  <tr className="border-y border-line text-ink-3">
                    <th scope="col" className="px-5 py-2.5 font-medium sm:px-6">Candidate</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Client</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Sent</th>
                    <th scope="col" className="px-5 py-2.5 font-medium sm:px-6">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 sm:px-6">
                        <p className="font-medium text-ink">{s.candidate.firstName} {s.candidate.lastName}</p>
                        <p className="text-[0.8125rem] text-ink-3">{s.candidate.headline || s.candidate.email}</p>
                      </td>
                      <td className="px-3 py-3 text-ink-2">{s.client?.company?.name || s.client?.email}{s.job?.title ? ` · ${s.job.title}` : ''}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-ink-3">{new Date(s.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3 sm:px-6"><StatusTag tone={SUBMISSION_TONE[s.status] || 'neutral'}>{s.status}</StatusTag></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      <p className="mt-6 text-sm text-ink-3">Need more clients or submissions? <Link to="/billing/pricing" className="link">See plans</Link></p>

      {modal === 'client' && <AddClientModal onClose={() => setModal(null)} onCreated={load} />}
      {modal === 'candidate' && <SubmitCandidateModal clients={clients} onClose={() => setModal(null)} onCreated={load} />}
    </DashboardLayout>
  );
};

export default VendorDashboard;
