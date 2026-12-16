// Recurring bills (rent, subscriptions, salary…): added automatically when due.
// Each occurrence gets an id derived from the rule and the date, so both phones
// create the same bill instead of two, and a deleted occurrence is never re-added.
import * as S from './store.js';
import { toUSD } from './rates.js';
import { today, pad, daysInMonth, addDays } from './util.js';

async function occurrenceId(ruleId, date) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`recurring:${ruleId}:${date}`));
  const h = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

// The amount of one occurrence: a planned amount for that month (rule.amounts['YYYY-MM']) wins over
// the usual amount. 0 means "skip that month".
export function amountFor(rule, date) {
  const m = rule.amounts?.[String(date).slice(0, 7)];
  return m !== undefined && m !== null && m !== '' ? Number(m) : Number(rule.amount) || 0;
}

// All due dates of a rule from its start up to `until` (inclusive) and its end date, newest last.
export function dueDates(rule, until = today(), max = 36) {
  const out = [];
  const start = rule.start;
  if (rule.end && rule.end < until) until = rule.end;
  if (!start || start > until) return out;
  const [sy, sm, sd] = start.split('-').map(Number);
  if (rule.freq === 'weekly') {
    for (let d = start; d <= until && out.length < 600; d = addDays(d, 7)) out.push(d);
  } else if (rule.freq === 'yearly') {
    for (let y = sy; ; y++) {
      const ym = `${y}-${pad(sm)}`;
      const d = `${ym}-${pad(Math.min(sd, daysInMonth(ym)))}`;
      if (d > until) break;
      out.push(d);
    }
  } else {
    for (let i = 0; ; i++) {
      const dt = new Date(sy, sm - 1 + i, 1);
      const ym = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
      const d = `${ym}-${pad(Math.min(sd, daysInMonth(ym)))}`;
      if (d > until) break;
      out.push(d);
    }
  }
  return out.slice(-max);
}

export function nextDate(rule) {
  return upcoming(rule, 1)[0] || '';
}
// The next n due dates after today (that have an amount).
export function upcoming(rule, n = 12, withZero = false) {
  const end = rule.end || '2999-12-31';
  const out = [];
  let from = withZero ? addDays(today(), -1) : today(); // the form also shows today's one
  for (let guard = 0; out.length < n && guard < 40; guard++) {
    // look a few years ahead at a time
    const until = `${Number(from.slice(0, 4)) + 3}-12-31`;
    const next = dueDates({ ...rule, end: undefined }, until < end ? until : end, 100000).filter((d) => d > from);
    if (!next.length) break;
    for (const d of next) if (out.length < n && (withZero || amountFor(rule, d) > 0)) out.push(d);
    from = next.at(-1);
    if (until >= end) break;
  }
  return out;
}
// A rule from the AI or a form, cleaned: only known fields, sane values.
export function cleanRule(r, base = {}) {
  const x = { ...base, ...r };
  const amounts = {};
  for (const [k, v] of Object.entries(x.amounts || {})) if (/^\d{4}-\d{2}$/.test(k) && Number(v) >= 0 && v !== '' && v !== null) amounts[k] = Math.round(Number(v) * 100) / 100;
  return {
    id: x.id, type: x.type === 'income' ? 'income' : 'expense', category: x.category, amount: Math.round((Number(x.amount) || 0) * 100) / 100,
    currency: x.currency || 'USD', user: x.user, freq: ['weekly', 'monthly', 'yearly'].includes(x.freq) ? x.freq : 'monthly',
    start: /^\d{4}-\d{2}-\d{2}$/.test(x.start || '') ? x.start : today(), end: /^\d{4}-\d{2}-\d{2}$/.test(x.end || '') ? x.end : '',
    time: /^\d{2}:\d{2}$/.test(x.time || '') ? x.time : '', tag: String(x.tag || '').trim().slice(0, 40), note: String(x.note || '').trim().slice(0, 100),
    amounts, paused: !!x.paused,
  };
}

let running = false;
export async function runRecurring() {
  if (running) return 0;
  running = true;
  let added = 0;
  try {
    for (const rule of S.getSettings().recurring || []) {
      if (rule.paused) continue;
      for (const d of dueDates(rule)) {
        const amount = Math.round(amountFor(rule, d) * 100) / 100;
        if (!(amount > 0)) continue; // no amount (or 0 planned) for this month
        const id = await occurrenceId(rule.id, d);
        if (S.get(id)) continue; // already there (or deleted on purpose)
        S.save({
          id,
          type: rule.type,
          date: `${d} ${rule.time || '09:00'}`,
          category: rule.category,
          tag: rule.tag || '',
          currency: rule.currency || 'USD',
          amount,
          amountUSD: toUSD(amount, rule.currency || 'USD'),
          user: rule.user,
          note: rule.note || '',
          excluded: false,
          reimbursed: false,
          receipts: [],
          recurring: rule.id,
        });
        added++;
      }
    }
  } finally {
    running = false;
  }
  return added;
}
