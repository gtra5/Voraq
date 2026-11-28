import { statusLabel, statusToneClass, toneClass } from '../../utils/statuses';

// Pill with a status dot. Pass `status` for application statuses, or
// `tone` + children for any other state label (e.g. Active / Closed).
// `plain` drops the fill for dense lists where a column of pills gets loud.
const StatusTag = ({ status, tone, plain = false, children }) => {
  const toneCls = tone ? toneClass(tone) : statusToneClass(status);
  return (
    <span className={plain ? `inline-flex items-center gap-1.5 text-[0.8125rem] font-medium whitespace-nowrap ${toneCls} !bg-transparent` : `chip ${toneCls}`}>
      <span className="size-1.5 shrink-0 rounded-full bg-[var(--dot)]" aria-hidden="true" />
      {children ?? statusLabel(status)}
    </span>
  );
};

export default StatusTag;
