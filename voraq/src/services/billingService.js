import api from './api';

export const getPlans = () => api.get('/billing/plans').then(({ data }) => data.data);
export const getBillingOverview = () => api.get('/billing/overview').then(({ data }) => data.data);

// Buys one month or one year of a plan (tier: basic | pro | enterprise, interval: monthly | yearly).
// The server picks the gateway from the currency: NGN -> Paystack, CAD -> Stripe.
// `idempotencyKey` makes a double-click / retry return the same checkout instead of a second one.
export const initializePayment = ({ currency, tier, interval }, idempotencyKey) =>
  api
    .post('/payments/initialize', { currency, tier, interval }, idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined)
    .then(({ data }) => data.data);

export const verifyPayment = (reference) =>
  api.get(`/payments/verify/${encodeURIComponent(reference)}`).then(({ data }) => data.data.transaction);

// Returns { resumeUrl } — a short-lived link (the file bucket is private). Pass { download: true } to save the file instead of opening it.
export const unlockResume = (applicationId, { download = false } = {}) =>
  api.post('/billing/resume-unlocks', { applicationId, download }).then(({ data }) => data.data);
