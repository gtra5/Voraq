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

  let cta;
  if (isCurrent && !isPaid) cta = <Button variant="secondary" disabled className="w-full">Current plan</Button>;
  else if (!isPaid) cta = <Button variant="secondary" disabled className="w-full">Included free</Button>;
  else if (managed) cta = <Button variant="secondary" disabled className="w-full">Managed by your agency</Button>;
  else if (lowerThanCurrent) cta = <Button variant="secondary" disabled className="w-full">Lower than your plan</Button>;
  else {
    cta = (
      <Button
        variant={popular ? 'primary' : 'secondary'}
        className="w-full"
        loading={checkout.pendingKey === plan.key}
        disabled={checkout.pendingKey !== null}
        onClick={() => checkout.start({ currency, tier: plan.key, interval }, plan.key)}
      >
        {isCurrent ? `Renew ${interval === 'yearly' ? 'for a year' : 'for a month'}` : `Choose ${plan.label}`}
      </Button>
    );
  }

  return (
    <article
      className={`card relative flex flex-col p-5 ${popular ? 'border-brand ring-1 ring-brand' : ''} ${isCurrent ? 'bg-brand-soft/40' : ''}`}
      aria-label={`${plan.label} plan`}
    >
      {popular && <span className="chip absolute -top-3 left-5 bg-brand text-white">Most popular</span>}
      <h2 className="text-lg font-semibold text-ink">{plan.label}</h2>
      <p className="mt-1 min-h-10 text-sm text-ink-3">{BLURB[plan.key]}</p>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{isPaid ? formatMoney(price, currency) : 'Free'}</span>
        {isPaid && <span className="text-sm text-ink-3">/ {interval === 'yearly' ? 'year' : 'month'}</span>}
      </p>
      <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm text-ink-2">
        {featureList(plan.limits, plan.jobPostScope).map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check size={16} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">{cta}</div>
    </article>
  );
};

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

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-line-strong bg-surface p-1">
          {[['monthly', 'Monthly'], ['yearly', 'Yearly · 2 months free']].map(([key, label]) => (
            <button
              key={key} type="button" role="radio" aria-checked={interval === key} onClick={() => setInterval(key)}
              className={`h-9 rounded-full px-4 text-sm font-semibold transition-colors ${interval === key ? 'bg-brand text-white' : 'text-ink-2 hover:bg-sunken'}`}
            >{label}</button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Currency" className="inline-flex rounded-full border border-line-strong bg-surface p-1">
          {Object.values(CURRENCIES).map((c) => (
            <button
              key={c.code}
              type="button"
              role="radio"
              aria-checked={currency === c.code}
              onClick={() => setCurrency(c.code)}
              className={`h-9 rounded-full px-4 text-sm font-semibold transition-colors ${
                currency === c.code ? 'bg-brand text-white' : 'text-ink-2 hover:bg-sunken'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        </div>
        <p className="text-sm text-ink-3">Pay securely with {gateway}. Plans don't renew by themselves — you choose when to renew.</p>
      </div>

      {managed && <Notice tone="info" className="mb-6">Billing for this account is managed by your agency.</Notice>}
      {(checkout.error || error) && <Notice className="mb-6">{checkout.error || error}</Notice>}

      {!plans ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-busy="true" aria-label="Loading plans">
          {TIER_ORDER.map((t) => <div key={t} className="card h-96 p-5"><div className="skeleton h-5 w-24 rounded-full" /><div className="skeleton mt-4 h-9 w-32 rounded-full" /></div>)}
        </div>
      ) : (
        <div className="grid gap-4 pt-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans.plans.map((p) => (
            <PlanCard key={p.key} plan={p} currency={currency} interval={interval} currentTier={currentTier} managed={managed} checkout={checkout} />
          ))}
        </div>
      )}

    </DashboardLayout>
  );
};

export default EmployerPricing;
