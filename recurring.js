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

// All due dates of a rule from its start up to `until` (inclusive), newest last.
export function dueDates(rule, until = today(), max = 36) {
  const out = [];
  const start = rule.start;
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
  const all = dueDates(rule, '2999-12-31', 100000);
  return all.find((d) => d > today()) || '';
}

let running = false;
export async function runRecurring() {
  if (running) return 0;
  running = true;
  let added = 0;
  try {
    for (const rule of S.getSettings().recurring || []) {
      if (rule.paused || !(rule.amount > 0)) continue;
      for (const d of dueDates(rule)) {
        const id = await occurrenceId(rule.id, d);
        if (S.get(id)) continue; // already there (or deleted on purpose)
        S.save({
          id,
          type: rule.type,
          date: `${d} ${rule.time || '09:00'}`,
          category: rule.category,
          tag: rule.tag || '',
          currency: rule.currency || 'USD',
          amount: rule.amount,
          amountUSD: toUSD(rule.amount, rule.currency || 'USD'),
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
