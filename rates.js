// Live exchange rates (units of currency per 1 USD) from a free, key-less API.
// Totals and charts are always in USD; rates are only used to convert new entries.
export const CURRENCIES = ['USD', 'CNY', 'JPY', 'KZT', 'EUR'];
const FALLBACK = { USD: 1, CNY: 7.1, JPY: 150, KZT: 520, EUR: 0.92, GBP: 0.75, RUB: 80 };
const KEY = 'fl_rates';
const MAX_AGE = 6 * 3600e3;

let state = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
})() || { rates: FALLBACK, updated: 0, source: 'fallback' };

export const getRates = () => ({ ...FALLBACK, ...state.rates });
export const ratesUpdated = () => state.updated;
export const rate = (cur) => getRates()[cur] || 1;
export const toUSD = (amount, cur) => (cur === 'USD' ? amount : Math.round((amount / rate(cur)) * 100) / 100);

export async function refreshRates(force = false) {
  if (!force && Date.now() - state.updated < MAX_AGE) return false;
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
    const json = await res.json();
    if (json.result !== 'success') throw new Error('rates');
    const rates = {};
    for (const c of [...CURRENCIES, 'GBP', 'RUB']) if (json.rates[c]) rates[c] = json.rates[c];
    state = { rates, updated: Date.now(), source: 'open.er-api.com' };
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
