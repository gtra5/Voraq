import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getPlans, getBillingOverview } from '../services/billingService';

// `currency` and `interval` are the pricing-page toggles: what prices are shown in and paid for.
// NGN is paid through Paystack and CAD through Stripe (the server picks the gateway). The
// first-visit default follows the browser's time zone — Canada -> CAD, everyone else -> NGN.
const guessCurrency = () => {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return /^(America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Whitehorse|Yellowknife|Iqaluit))/.test(zone) ? 'CAD' : 'NGN';
  } catch {
    return 'NGN';
  }
};

export const useBillingStore = create(
  persist(
    (set, get) => ({
      currency: guessCurrency(),
      interval: 'monthly',
      plans: null,
      overview: null,
      loading: false,
      error: '',

      setCurrency: (currency) => set({ currency }),
      setInterval: (interval) => set({ interval }),

      loadPlans: async () => {
        if (get().plans) return;
        try {
          set({ plans: await getPlans() });
        } catch {
          set({ error: 'Could not load plans.' });
        }
      },

      loadOverview: async () => {
        set({ loading: true, error: '' });
        try {
          const overview = await getBillingOverview();
          set({ overview, loading: false });
        } catch (err) {
          set({ loading: false, error: err.response?.data?.message || 'Could not load billing details.' });
        }
      },

      reset: () => set({ plans: null, overview: null, error: '' }),
    }),
    { name: 'voraq-billing-prefs', partialize: (s) => ({ currency: s.currency, interval: s.interval }) },
  ),
);
