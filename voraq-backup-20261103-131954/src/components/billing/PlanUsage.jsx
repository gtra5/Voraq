import Panel from '../ui/Panel';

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
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-ink-3 tabular-nums">{unlimited ? `${used} used · unlimited` : `${used} / ${limit}`}{resets ? ' this month' : ''}{scope === 'lifetime' ? ' (total)' : ''}</span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-label={label}
        aria-valuemin={0} aria-valuemax={unlimited ? undefined : limit} aria-valuenow={used}
      >
        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-danger' : 'bg-brand'}`} style={{ width: unlimited ? '8%' : `${pct}%` }} />
      </div>
    </div>
  );
};

// How much of the current plan has been used. Hidden features (limit 0) are left out.
const PlanUsage = ({ overview, planLabel }) => {
  const interval = overview?.subscription?.interval;
  const entries = overview ? Object.entries(overview.usage).filter(([, v]) => v.limit !== 0) : [];
  return (
    <Panel
      title="Your plan"
      description={overview ? `You're on the ${planLabel} plan${interval && overview.tier !== 'free' ? ` (${interval})` : ''}.` : undefined}
      className="mb-6"
    >
      {overview ? (
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {entries.map(([key, v]) => <UsageMeter key={key} label={USAGE_LABELS[key] || key} {...v} />)}
          {overview.subscription.expiresAt && (
            <p className="text-[0.8125rem] text-ink-3 sm:col-span-2">
              Your plan renews or ends on {new Date(overview.subscription.expiresAt).toLocaleDateString()}.
            </p>
          )}
        </div>
      ) : <div className="skeleton h-20 w-full rounded-xl" aria-hidden="true" />}
    </Panel>
  );
};

export default PlanUsage;
