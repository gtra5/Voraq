import { formatters } from '../../utils/formatters';

const USAGE_LABELS = {
  jobPost: 'Job posts',
  resumeView: 'Resume unlocks',
  candidateSubmission: 'Candidate submissions',
  subAccount: 'Client sub-accounts',
};

const UsageMeter = ({ label, used, limit, resets, scope }) => {
  const unlimited = limit === -1;
  const pct = unlimited ? 0 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  return (
    <div className="tile px-5 py-4 sm:px-6 sm:py-5">
      <p className="text-[0.8125rem] text-ink-3">{label}{resets ? ' this month' : ''}{scope === 'lifetime' ? ' (total)' : ''}</p>
      <p className="mt-1 text-[1.0625rem] font-semibold text-ink tabular-nums">
        {used}<span className="font-normal text-ink-3">{unlimited ? ' · unlimited' : ` of ${limit}`}</span>
      </p>
      {!unlimited && (
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-label={label}
          aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}
        >
          <div className={`h-full rounded-full ${pct >= 100 ? 'bg-danger' : 'bg-ink'}`} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
};

// How much of the current plan has been used, as a board of meters.
// Hidden features (limit 0) are left out.
const PlanUsage = ({ overview, planLabel }) => {
  const interval = overview?.subscription?.interval;
  const entries = overview ? Object.entries(overview.usage).filter(([, v]) => v.limit !== 0) : [];
  const expires = overview?.subscription?.expiresAt;
  return (
    <section aria-labelledby="plan-usage-title" className="mb-12">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="plan-usage-title" className="text-[0.9375rem] font-semibold text-ink">
          {overview ? <>You’re on <span className="text-ink">{planLabel}</span>{interval && overview.tier !== 'free' ? <span className="font-normal text-ink-3"> · {interval}</span> : null}</> : 'Your plan'}
        </h2>
        {expires && <p className="text-[0.8125rem] text-ink-3">Active until {formatters.date(expires)}</p>}
      </div>
      {overview ? (
        <div className={`board grid-cols-1 sm:grid-cols-2 ${entries.length >= 4 ? 'lg:grid-cols-4' : entries.length === 3 ? 'lg:grid-cols-3' : ''}`}>
          {entries.map(([key, v]) => <UsageMeter key={key} label={USAGE_LABELS[key] || key} {...v} />)}
        </div>
      ) : <div className="skeleton h-24 w-full" aria-hidden="true" />}
    </section>
  );
};

export default PlanUsage;
