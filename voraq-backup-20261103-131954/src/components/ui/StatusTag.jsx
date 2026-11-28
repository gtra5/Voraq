import { statusLabel, statusToneClass, toneClass } from '../../utils/statuses';

// Pill with a status dot. Pass `status` for application statuses, or
// `tone` + children for any other state label (e.g. Active / Closed).
const StatusTag = ({ status, tone, children }) => (
  <span className={`chip ${tone ? toneClass(tone) : statusToneClass(status)}`}>
    <span className="size-1.5 shrink-0 rounded-full bg-[var(--dot)]" aria-hidden="true" />
    {children ?? statusLabel(status)}
  </span>
);

export default StatusTag;
