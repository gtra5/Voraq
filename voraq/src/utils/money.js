// Amounts from the API are integer MINOR units (kobo / cents). Convert only at the edges.
const LOCALES = { NGN: 'en-NG', CAD: 'en-CA' };
export const CURRENCIES = {
  NGN: { code: 'NGN', symbol: '₦', label: 'NGN - ₦' },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD - CA$' },
};

export const formatMoney = (minor, currency = 'NGN') => {
  const value = (Number(minor) || 0) / 100;
  try {
    return new Intl.NumberFormat(LOCALES[currency] || 'en', {
      style: 'currency', currency, minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `${CURRENCIES[currency]?.symbol || ''}${value.toLocaleString()}`;
  }
};
