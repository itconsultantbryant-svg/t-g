// Money is ALWAYS integer minor units (cents). Never floats for money.
export const CURRENCIES = {
  LRD: { code: 'LRD', symbol: 'L$', name: 'Liberian dollar', minorRate: 100 },
  USD: { code: 'USD', symbol: '$', name: 'US dollar', minorRate: 100 },
};

export function parseAmountToMinor(input, currency = 'LRD') {
  if (input === null || input === undefined) return null;
  const s = String(input).trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ''] = s.split('.');
  const minor = Number(whole) * 100 + Number((frac + '00').slice(0, 2));
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}

export function formatMoney(minor, currency = 'LRD') {
  const c = CURRENCIES[currency] || CURRENCIES.LRD;
  const sign = minor < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(minor));
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  const cents = String(abs % 100).padStart(2, '0');
  return `${sign}${c.symbol}${whole}.${cents}`;
}

export function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch { return iso; }
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

// Sandbox fee rule used across demo flows: 1% capped, shown before confirmation.
export function demoFeeMinor(amountMinor) {
  return Math.min(Math.round(amountMinor * 0.01), 500000);
}
