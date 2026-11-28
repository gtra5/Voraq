// Visual tone per application status: soft fill + readable text + a solid dot.
const TONES = {
  neutral: 'bg-sunken text-ink-2 [--dot:var(--ink-3)]',
  info: 'bg-info-soft text-info [--dot:var(--info)]',
  brand: 'bg-brand-soft text-brand-ink [--dot:var(--brand)]',
  warning: 'bg-warning-soft text-warning [--dot:var(--warning)]',
  success: 'bg-success-soft text-success [--dot:var(--success)]',
  danger: 'bg-danger-soft text-danger [--dot:var(--danger)]',
};

const STATUS_TONE = {
  pending: 'neutral',
  reviewed: 'info',
  shortlisted: 'brand',
  interview: 'warning',
  offered: 'success',
  hired: 'success',
  rejected: 'danger',
  withdrawn: 'neutral',
};

export const toneClass = (tone) => TONES[tone] || TONES.neutral;

export const statusToneClass = (status) => toneClass(STATUS_TONE[status]);

export const statusLabel = (status) => {
  const labels = {
    pending: 'In review',
    reviewed: 'Reviewed',
    shortlisted: 'Shortlisted',
    interview: 'Interview',
    offered: 'Offer',
    hired: 'Hired',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
  };
  return labels[status] || status;
};
