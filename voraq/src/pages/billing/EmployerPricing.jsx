import { Check } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Notice from '../../components/ui/Notice';
import Seo from '../../components/Seo';
import PlanUsage from '../../components/billing/PlanUsage';
import { useBilling, useCheckout } from '../../hooks/useBilling';
import { CURRENCIES, formatMoney } from '../../utils/money';

const TIER_ORDER = ['free', 'basic', 'pro', 'enterprise'];
const BLURB = {
  free: 'Try Voraq with the basics.',
  basic: 'For teams hiring regularly.',
  pro: 'For busy hiring teams and growing agencies.',
  enterprise: 'For agencies running many clients.',
};

const featureList = (limits, scope) => {
  const items = [];
  if (scope === 'lifetime') items.push(`${limits.jobPost} free job post (one-time)`);
  else items.push(limits.jobPost === -1 ? 'Unlimited active job posts' : `${limits.jobPost} active job posts at a time`);
  items.push(limits.resumeView === -1 ? 'Unlimited resume unlocks' : `${limits.resumeView} resume unlocks / month`);
  if (limits.candidateSubmission !== 0) {
    items.push(limits.candidateSubmission === -1 ? 'Unlimited candidate submissions' : `${limits.candidateSubmission} candidate submissions / month`);
  }
  if (limits.subAccount > 0) items.push(`${limits.subAccount} client sub-accounts`);
  return items;
};

const PlanCard = ({ plan, currency, interval, currentTier, managed, checkout }) => {
  const isCurrent = plan.key === currentTier;
  const price = plan.price[interval][currency];
  const isPaid = price > 0;
  const lowerThanCurrent = TIER_ORDER.indexOf(plan.key) < TIER_ORDER.indexOf(currentTier);
  const popular = plan.key === 'pro';

  // Unavailable choices read as a plain status line, not a greyed-out button.
  const note = (text) => <p className="flex h-11 items-center text-sm text-ink-3">{text}</p>;
  let cta;
  if (isCurrent && !isPaid) cta = note('Your current plan');
  else if (!isPaid) cta = note('Included free');
  else if (managed) cta = note('Managed by your agency');
  else if (lowerThanCurrent) cta = note('Below your current plan');
  else {
    cta = (
      <Button
        variant={popular ? 'lime' : isCurrent ? 'secondary' : 'primary'}
        className={`w-full ${popular ? 'dark:bg-ink dark:text-paper dark:hover:bg-ink/90' : ''}`}
        loading={checkout.pendingKey === plan.key}
        disabled={checkout.pendingKey !== null}
        onClick={() => checkout.start({ currency, tier: plan.key, interval }, plan.key)}
      >
        {isCurrent ? `Renew ${interval === 'yearly' ? 'for a year' : 'for a month'}` : `Choose ${plan.label}`}
      </Button>
    );
  }

  return (
    <article className={`tile flex flex-col p-6 ${popular ? 'workspace-navy bg-surface' : ''}`} aria-label={`${plan.label} plan`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[0.9375rem] font-semibold text-ink">{plan.label}</h2>
        {isCurrent ? (
          <span className="chip bg-ink text-paper">Current plan</span>
        ) : popular ? (
          <span className="chip bg-lime text-navy dark:bg-brand-soft dark:text-brand-ink">Most popular</span>
        ) : null}
      </div>
      <p className="mt-1 min-h-10 text-[0.8125rem] text-ink-3">{BLURB[plan.key]}</p>
      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="font-display text-[1.75rem] leading-none tracking-[-0.03em] text-ink tabular-nums">{isPaid ? formatMoney(price, currency) : 'Free'}</span>
        {isPaid && <span className="text-[0.8125rem] text-ink-3">/ {interval === 'yearly' ? 'year' : 'month'}</span>}
      </p>
      <ul className="mt-6 flex flex-1 flex-col divide-y divide-line border-t border-line text-sm text-ink-2">
        {featureList(plan.limits, plan.jobPostScope).map((f) => (
          <li key={f} className="flex items-start gap-2.5 py-2.5">
            <Check size={15} className={`mt-0.5 shrink-0 ${popular ? 'text-brand-ink' : 'text-success'}`} aria-hidden="true" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">{cta}</div>
    </article>
  );
};

const Segmented = ({ label, value, onChange, options }) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line-strong bg-surface p-1">
    {options.map(([key, text]) => (
      <button
        key={key} type="button" role="radio" aria-checked={value === key} onClick={() => onChange(key)}
        className={`h-9 rounded-full px-4 text-sm font-semibold transition-colors ${value === key ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
      >{text}</button>
    ))}
  </div>
);

const EmployerPricing = () => {
  const { plans, overview, currency, setCurrency, interval, setInterval, error } = useBilling();
  const checkout = useCheckout();
  const currentTier = overview?.tier || 'free';
  const managed = overview?.managedByParent;
  const gateway = currency === 'NGN' ? 'Paystack' : 'Stripe';

  return (
    <DashboardLayout>
      <Seo title="Plans & pricing" />
      <PageHeader
        title="Plans & pricing"
        description="Your first job post is free. To post more, pick a monthly or yearly plan."
      />

      <PlanUsage overview={overview} planLabel={plans?.plans.find((p) => p.key === currentTier)?.label || currentTier} />

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Billing period" value={interval} onChange={setInterval} options={[['monthly', 'Monthly'], ['yearly', 'Yearly · 2 months free']]} />
          <Segmented label="Currency" value={currency} onChange={setCurrency} options={Object.values(CURRENCIES).map((c) => [c.code, c.label])} />
        </div>
        <p className="max-w-md text-[0.8125rem] text-ink-3">Pay securely with {gateway}. Plans don’t renew by themselves. You choose when to renew.</p>
      </div>

      {managed && <Notice tone="info" className="mb-6">Billing for this account is managed by your agency.</Notice>}
      {(checkout.error || error) && <Notice className="mb-6">{checkout.error || error}</Notice>}

      {!plans ? (
        <div className="board sm:grid-cols-2 xl:grid-cols-4" role="status" aria-busy="true" aria-label="Loading plans">
          {TIER_ORDER.map((t) => <div key={t} className="tile h-96 p-6"><div className="skeleton h-5 w-24 rounded-full" /><div className="skeleton mt-6 h-9 w-32 rounded-full" /></div>)}
        </div>
      ) : (
        <div className="board sm:grid-cols-2 xl:grid-cols-4">
          {plans.plans.map((p) => (
            <PlanCard key={p.key} plan={p} currency={currency} interval={interval} currentTier={currentTier} managed={managed} checkout={checkout} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default EmployerPricing;
