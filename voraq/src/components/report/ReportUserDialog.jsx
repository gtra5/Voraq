import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import { REPORT_REASONS, REPORT_DETAILS_MAX, reportUser } from '../../services/reportService';

// Turn whatever came back into a sentence a person can act on. The backend
// sends a clear `message` for the cases that matter (a duplicate open
// report, a rate limit); anything else gets a generic retry prompt rather
// than leaking a raw error.
const friendlyError = (err) => {
  const status = err.response?.status;
  const message = err.response?.data?.message;
  if (status === 429) return message || 'You have submitted several reports recently. Please try again later.';
  if (status && status < 500 && typeof message === 'string') return message;
  if (!err.response) return 'Could not reach the server. Check your connection and try again.';
  return 'Something went wrong sending your report. Please try again.';
};

// The dialog's form state lives in an inner component that is only mounted
// while the modal is open, so closing and reopening always starts from a
// clean slate without any reset-on-open effect.
const ReportForm = ({ reportedUser, conversationId, jobId, onClose }) => {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // UX guard only — the backend's duplicate-open-report index is the
    // real protection against a double submit.
    if (submitting || !reason) return;
    setError('');
    setSubmitting(true);
    try {
      await reportUser({ reportedUserId: reportedUser.id, reason, details, conversationId, jobId });
      setSubmitted(true);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center" role="status">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 size={24} aria-hidden="true" />
        </span>
        <h3 className="text-lg font-semibold text-ink">Report received</h3>
        <p className="max-w-sm text-sm leading-6 text-ink-2">
          Thanks for letting us know. The Voraq team will review this account. You don&apos;t need to do anything else.
        </p>
        <Button className="mt-2" onClick={onClose}>Done</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <p className="text-sm leading-6 text-ink-2">
        Tell us what&apos;s wrong with <span className="font-semibold text-ink">{reportedUser.name}</span>. Reports are reviewed by the Voraq team.
      </p>

      <fieldset>
        <legend className="field-label">What best describes the problem?</legend>
        <div className="mt-2 flex flex-col gap-2">
          {REPORT_REASONS.map((r) => (
            <label
              key={r.value}
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line-strong px-4 py-3 transition-colors hover:bg-sunken has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
            >
              <input
                type="radio"
                name="report-reason"
                value={r.value}
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
                className="mt-1"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">{r.label}</span>
                <span className="block text-[0.8125rem] text-ink-3">{r.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {reason === 'fraud_scam' && (
        <Notice tone="info">
          If you&apos;ve already sent money or sensitive details to this person, contact your bank right away. A report here doesn&apos;t recover funds.
        </Notice>
      )}

      <div>
        <label htmlFor="report-details" className="field-label">Details <span className="font-normal text-ink-3">(optional)</span></label>
        <textarea
          id="report-details"
          className="field"
          rows={4}
          maxLength={REPORT_DETAILS_MAX}
          placeholder="What happened? Include anything that helps us review it."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <p className="field-hint text-right tabular-nums">{details.length}/{REPORT_DETAILS_MAX}</p>
      </div>

      {error && <Notice>{error}</Notice>}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
        <Button type="submit" loading={submitting} disabled={!reason}>Submit report</Button>
      </div>
    </form>
  );
};

const ReportUserDialog = ({ isOpen, onClose, reportedUser, conversationId, jobId }) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Report this account" size="md">
    <ReportForm reportedUser={reportedUser} conversationId={conversationId} jobId={jobId} onClose={onClose} />
  </Modal>
);

export default ReportUserDialog;
