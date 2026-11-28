import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { buttonClasses } from '../../components/ui/buttonStyles';
import Seo from '../../components/Seo';
import { verifyPayment } from '../../services/billingService';
import { useBillingStore } from '../../stores/billingStore';
import { formatMoney } from '../../utils/money';

// Where Paystack / Stripe send the customer back to. We never trust the URL — we ask
// our server, which asks the gateway. The webhook can land a few seconds later, so we poll briefly.
const MAX_TRIES = 8;

const BillingCallback = () => {
  const [params] = useSearchParams();
  const reference = params.get('reference');
  const canceled = params.get('canceled') === '1';
  const [tx, setTx] = useState(null);
  const [state, setState] = useState(canceled ? 'canceled' : 'checking');

  useEffect(() => {
    if (!reference || canceled) return undefined;
    let stop = false;
    let tries = 0;
    const tick = async () => {
      try {
        const t = await verifyPayment(reference);
        if (stop) return;
        setTx(t);
        if (t.status === 'completed') { setState('success'); useBillingStore.getState().loadOverview(); return; }
        if (t.status === 'failed') { setState('failed'); return; }
      } catch { /* keep trying */ }
      tries += 1;
      if (tries >= MAX_TRIES) { if (!stop) setState('pending'); return; }
      setTimeout(tick, 2000);
    };
    tick();
    return () => { stop = true; };
  }, [reference, canceled]);

  const view = {
    checking: { Icon: Clock, tone: 'text-ink-3', title: 'Confirming your payment…', text: 'This only takes a moment. Please keep this page open.' },
    success: { Icon: CheckCircle2, tone: 'text-success', title: 'Payment received', text: tx ? `Your ${formatMoney(tx.amount, tx.currency)} payment went through and your plan is active.` : 'Your plan is now active.' },
    pending: { Icon: Clock, tone: 'text-warning', title: 'Still processing', text: "Your bank hasn't confirmed yet. Your plan will switch on automatically once it does — check back in a few minutes." },
    failed: { Icon: XCircle, tone: 'text-danger', title: 'Payment was not completed', text: "You haven't been charged for this attempt. You can try again." },
    canceled: { Icon: XCircle, tone: 'text-danger', title: 'Payment canceled', text: 'No money was taken. You can try again whenever you like.' },
  }[reference || canceled ? state : 'failed'];

  return (
    <DashboardLayout>
      <Seo title="Payment status" />
      <div className="mx-auto mt-10 flex max-w-md flex-col items-center px-6 py-12 text-center" role="status" aria-live="polite">
        <view.Icon size={44} className={view.tone} aria-hidden="true" />
        <h1 className="mt-5 text-[1.5rem] leading-tight tracking-[-0.03em] text-ink">{view.title}</h1>
        <p className="mt-2 text-sm text-ink-2">{view.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/billing/pricing" className={buttonClasses()}>View my plan</Link>
          <Link to="/dashboard/employer" className={buttonClasses({ variant: 'secondary' })}>Back to home</Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BillingCallback;
