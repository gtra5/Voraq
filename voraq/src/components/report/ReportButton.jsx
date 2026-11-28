import { useState } from 'react';
import { Flag } from 'lucide-react';
import Button from '../ui/Button';
import ReportUserDialog from './ReportUserDialog';

// Trigger + dialog in one: drop it next to anything that identifies a
// person (a chat header, a profile, a job's employer). Renders nothing if
// there's no reportable account id, so callers don't each need a guard.
const ReportButton = ({ reportedUser, conversationId, jobId, label = 'Report', iconOnly = false, className = '' }) => {
  const [open, setOpen] = useState(false);
  if (!reportedUser?.id) return null;

  return (
    <>
      {iconOnly ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Report ${reportedUser.name}`}
          title="Report"
          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger ${className}`}
        >
          <Flag size={16} aria-hidden="true" />
        </button>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className={className}>
          <Flag aria-hidden="true" /> {label}
        </Button>
      )}
      <ReportUserDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        reportedUser={reportedUser}
        conversationId={conversationId}
        jobId={jobId}
      />
    </>
  );
};

export default ReportButton;
