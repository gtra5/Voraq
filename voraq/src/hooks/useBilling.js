import { useCallback, useEffect, useRef, useState } from 'react';
import { useBillingStore } from '../stores/billingStore';
import { initializePayment } from '../services/billingService';

/** Plans + the account's tier and usage. Loads once on mount. */
export const useBilling = () => {
  const store = useBillingStore();
  useEffect(() => {
    store.loadPlans();
    store.loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { ...store, refresh: store.loadOverview };
};

/**
 * Starts a payment and sends the browser to the gateway's checkout page
 * (Paystack for NGN, Stripe for CAD — the server decides).
 * One idempotency key per attempt means a double-click can't create two checkouts.
 */
export const useCheckout = () => {
  const [pendingKey, setPendingKey] = useState(null);
  const [error, setError] = useState('');
  const keyRef = useRef(crypto.randomUUID());

  const start = useCallback(async (payload, key = 'default') => {
    setError('');
    setPendingKey(key);
    try {
      const { checkoutUrl } = await initializePayment(payload, `${key}:${keyRef.current}`);
      window.location.assign(checkoutUrl);
    } catch (err) {
      keyRef.current = crypto.randomUUID(); // a failed attempt may be retried fresh
      setError(err.response?.data?.message || 'We could not start the payment. Please try again.');
      setPendingKey(null);
    }
  }, []);

  return { start, pendingKey, error, clearError: () => setError('') };
};
