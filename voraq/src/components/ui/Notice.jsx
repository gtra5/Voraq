import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const TONES = {
  error: { cls: 'bg-danger-soft text-danger', Icon: AlertCircle, role: 'alert' },
  success: { cls: 'bg-success-soft text-success', Icon: CheckCircle2, role: 'status' },
  info: { cls: 'bg-brand-soft text-brand-ink', Icon: Info, role: 'status' },
};

// Inline message for form errors, confirmations and hints.
const Notice = ({ tone = 'error', children, action, className = '' }) => {
  const { cls, Icon, role } = TONES[tone] || TONES.error;
  return (
    <div role={role} className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium ${cls} ${className}`}>
      <Icon size={17} className="mt-px shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
};

export default Notice;
