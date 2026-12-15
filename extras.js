// Extra cards: budget alert and month summary (Bills), savings goals and trips (Budget),
// and the comparison with the same period a year earlier (Stats).
import * as S from './store.js';
import { t, catName, monthLabel, shortDate } from './i18n.js';
import {
  esc, money, conv, fromMain, mainCur, SYM, today, ymNow, addDays, addMonths, uuid, state, inScope, cat, catIcon, data, totals,
  on, onInput, onChangeAct, openPage, closePage, refreshPages, toast, confirmBox, feature, hooks,
} from './util.js';
import { budgetFor } from './settings.js';
import { openAI } from './ai.js';

// billRow, groupByDay and summaryCard live in app.js; it hands them over at start.
let H = {};
export const initExtras = (h) => (H = h);

const expOf = (list) => list.filter((x) => x.type === 'expense' && !x.excluded);
const pct = (a, b) => Math.round((a / b) * 100);
const EMOJI_RE = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}️?)*/u;
const sumBy = (list) => {
  const m = {};
  for (const x of list) m[x.category] = (m[x.category] || 0) + x.amountUSD;
  return m;
};
const catLine = (k, right) => {
  const c = cat('expense', k);
  return `<div class="sm-row">${catIcon(c)}<span class="nm">${esc(catName(c))}</span>${right}</div>`;
};
const signed = (d) => `<b class="${d > 0 ? 'expense' : 'income'}">${d > 0 ? '+' : '−'}${money(Math.abs(d))}</b>`;

// ---------- 1. budget alert (Bills, current month) ----------
const ALERT_KEY = 'fl_alert_seen';
export function budgetAlert() {
  const ym = state.month;
  if (ym !== ymNow()) return '';
  const b = budgetFor(state.scope, ym);
  if (!b) return '';
  const items = expOf(inScope(data().list).filter((x) => x.date.startsWith(ym)));
  const by = sumBy(items);
  const all = items.reduce((s, x) => s + x.amountUSD, 0);
  const total = b.total || Object.values(b.cats || {}).reduce((s, v) => s + v, 0);
  const hits = Object.entries(b.cats || {})
    .filter(([k, lim]) => lim > 0 && (by[k] || 0) >= lim * 0.8)
    .map(([k, lim]) => ({ k, p: pct(by[k], lim) }))
    .sort((a, c) => c.p - a.p);
  if (total > 0 && all >= total * 0.8) hits.unshift({ k: '', p: pct(all, total) });
  if (!hits.length) return '';
  // Closing hides it until something new crosses 80% or 100%.
  const sig = `${ym}|${state.scope}|${hits.map((h) => h.k + (h.p >= 100 ? '!' : '')).join(',')}`;
  if (localStorage.getItem(ALERT_KEY) === sig) return '';
  const label = (h) => (h.k ? `${cat('expense', h.k).initials ? '' : cat('expense', h.k).emoji} ${esc(catName(cat('expense', h.k)))}` : t('total'));
  return `<div class="alert-bar" data-act="view" data-v="budget">
    <span class="al-ico">⚠️</span>
    <div class="al-mid"><b>${t('budgetAlert')}</b><div>${hits
      .slice(0, 4)
      .map((h) => `<span class="${h.p >= 100 ? 'expense' : ''}">${label(h)} ${h.p}%</span>`)
      .join(' · ')}</div></div>
    <button class="al-x" data-act="alert-x" data-v="${esc(sig)}" aria-label="✕">✕</button>
  </div>`;
}
on('alert-x', (d) => {
  localStorage.setItem(ALERT_KEY, d.v);
  hooks.renderMain();
});

// ---------- 2. month summary (Bills, first 10 days of a month) ----------
const SUM_KEY = 'fl_summary_seen';
export function monthSummary() {
  if (state.month !== ymNow() || Number(today().slice(8)) > 10) return '';
  const pm = addMonths(ymNow(), -1);
  const seen = `${pm}|${state.scope}`;
  if (localStorage.getItem(SUM_KEY) === seen) return '';
  const list = inScope(data().list).filter((x) => !x.excluded);
  const cur = list.filter((x) => x.date.startsWith(pm));
  if (!cur.length) return '';
  const tt = totals(cur);
  const now = sumBy(expOf(cur));
  // "usual" = average of the three months before
  const before = [1, 2, 3].map((n) => sumBy(expOf(list.filter((x) => x.date.startsWith(addMonths(pm, -n))))));
  const keys = new Set([...Object.keys(now), ...before.flatMap((m) => Object.keys(m))]);
  const diffs = [...keys]
    .map((k) => {
      const avg = before.reduce((s, m) => s + (m[k] || 0), 0) / 3;
      return { k, d: (now[k] || 0) - avg, avg };
    })
    .filter((x) => Math.abs(x.d) >= 30 && Math.abs(x.d) >= x.avg * 0.25);
  const up = diffs.filter((x) => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 3);
  const down = diffs.filter((x) => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 2);
  const saved = tt.inc - tt.exp;
  return `<div class="card pad month-sum">
    <div class="card-head"><h2>📅 ${t('monthSummary', { m: monthLabel(pm) })}</h2><button class="al-x" data-act="sum-x" data-v="${seen}" aria-label="✕">✕</button></div>
    <div class="sum-grid">
      <div><small>${t('expense')}</small><b class="expense">${money(tt.exp)}</b></div>
      <div><small>${t('income')}</small><b class="income">${money(tt.inc)}</b></div>
      <div><small>${t('savedAmt')}</small><b class="${saved < 0 ? 'expense' : ''}">${money(saved)}</b></div>
    </div>
    ${up.length ? `<p class="f-label">${t('moreThanUsual')}</p>${up.map((x) => catLine(x.k, signed(x.d))).join('')}` : ''}
    ${down.length ? `<p class="f-label">${t('lessThanUsual')}</p>${down.map((x) => catLine(x.k, signed(x.d))).join('')}` : ''}
    ${feature('ai') ? `<button class="secondary" data-act="sum-ai" data-v="${pm}">✨ ${t('askAISummary')}</button>` : ''}
  </div>`;
}
on('sum-x', (d) => {
  localStorage.setItem(SUM_KEY, d.v);
  hooks.renderMain();
});
on('sum-ai', (d) => openAI(t('aiSummaryPrompt', { m: monthLabel(d.v) })));

// ---------- 3. savings goals (Budget) ----------
const goals = () => S.getSettings().goals || [];
export function goalsCard() {
  const list = goals();
  return `<div class="card pad">
    <div class="card-head"><h2>🎯 ${t('goals')}</h2><button class="link" data-act="goal-new">＋ ${t('add')}</button></div>
    ${
      list.length
        ? list
            .map((g) => {
              const p = g.target ? Math.min(100, (g.saved / g.target) * 100) : 0;
              const done = g.target > 0 && g.saved >= g.target;
              return `<div class="goal-row">
          <div class="goal-main" data-act="goal-edit" data-id="${g.id}">${catIcon({ emoji: g.emoji, bg: '#fff1cc' })}
            <div class="mid"><div class="t1"><span class="nm">${esc(g.name)}</span><b>${money(g.saved)}</b></div>
            <div class="bar"><span class="ok" style="width:${Math.max(1, p)}%"></span></div>
            <div class="t2">${t('of')} ${money(g.target)} · ${done ? t('goalDone') : `${Math.floor(p)}%`}</div></div></div>
          <button class="chip goal-plus" data-act="goal-add" data-id="${g.id}" aria-label="${t('goalAdd')}">＋</button>
        </div>`;
            })
            .join('')
        : `<p class="t2">${t('goalsHint')}</p>`
    }
  </div>`;
}
on('goal-add', (d) => {
  const g = goals().find((x) => x.id === d.id);
  if (!g) return;
  const raw = prompt(t('goalAddPrompt', { c: SYM[mainCur()], name: g.name }));
  const n = Number(String(raw || '').replace(/\s/g, '').replace(',', '.'));
  if (!n) return;
  const saved = Math.max(0, Math.round((g.saved + fromMain(n)) * 100) / 100);
  S.saveSetting('goals', goals().map((x) => (x.id === g.id ? { ...x, saved } : x)));
  toast(`${g.emoji} ${money(saved)} / ${money(g.target)}`);
});

const GOAL_EMOJI = ['🎯', '🏖️', '✈️', '🏠', '🚗', '💍', '👶', '🎓', '💻', '📱', '🛋️', '🎁', '🏥', '🧳', '🐶', '💰', '🛟', '🌍'];
const gf = { id: null, name: '', emoji: '🎯', target: '', saved: 0 };
function openGoalForm(id) {
  const g = id && goals().find((x) => x.id === id);
  Object.assign(gf, g ? { ...g, target: String(Math.round(conv(g.target) * 100) / 100) } : { id: null, name: '', emoji: '🎯', target: '', saved: 0 });
  openPage(
    () => (gf.id ? t('edit') : t('newGoal')),
    () => `<div class="cf-preview">${catIcon({ emoji: gf.emoji, bg: '#fff1cc' }, 'ico huge')}<b>${esc(gf.name || '…')}</b></div>
      <label class="f-label">${t('goalName')}<input class="field" value="${esc(gf.name)}" maxlength="40" data-act="gf-name" data-focus="gf-name" placeholder="${t('goalNameHint')}"></label>
      <label class="f-label">${t('goalTarget')} (${SYM[mainCur()]})<input class="field" type="number" inputmode="decimal" min="0" value="${esc(gf.target)}" data-act="gf-target" data-focus="gf-target"></label>
      ${gf.id ? `<p class="t2">${t('savedAmt')}: <b>${money(gf.saved)}</b></p>` : ''}
      <p class="f-label">${t('icon')}</p>
      <div class="emoji-grid">${GOAL_EMOJI.map((e) => `<button class="${gf.emoji === e ? 'on' : ''}" data-act="gf-emoji" data-v="${e}">${e}</button>`).join('')}
        <input class="field emoji-in" placeholder="✏️" maxlength="4" data-act="gf-emoji-in" aria-label="${t('icon')}"></div>
      ${gf.id ? `<button class="danger" data-act="gf-delete">${t('delete')}</button>` : ''}`,
    { footer: () => `<button class="primary wide-btn" data-act="gf-save">${t('save')}</button>` },
  );
}
on('goal-new', () => openGoalForm(null));
on('goal-edit', (d) => openGoalForm(d.id));
onInput('gf-name', (el) => (gf.name = el.value));
onInput('gf-target', (el) => (gf.target = el.value));
on('gf-emoji', (d) => ((gf.emoji = d.v), refreshPages()));
onChangeAct('gf-emoji-in', (el) => {
  const m = el.value.match(EMOJI_RE);
  if (m) gf.emoji = m[0];
  refreshPages();
});
on('gf-save', () => {
  const name = gf.name.trim();
  const target = fromMain(Number(String(gf.target).replace(',', '.')) || 0);
  if (!name || !(target > 0)) return toast(t('goalNeedName'));
  const g = { id: gf.id || uuid(), name, emoji: gf.emoji, target, saved: gf.saved || 0 };
  const list = goals();
  S.saveSetting('goals', gf.id ? list.map((x) => (x.id === g.id ? g : x)) : [...list, g]);
  closePage();
});
on('gf-delete', async () => {
  if (!(await confirmBox(t('deleteGoal')))) return;
  S.saveSetting('goals', goals().filter((x) => x.id !== gf.id));
  closePage();
});

// ---------- 4. trips and events (Budget; bills carry the trip id) ----------
const trips = () => S.getSettings().trips || [];
export const tripById = (id) => trips().find((x) => x.id === id);
export const tripFor = (day) => trips().find((x) => x.from <= day && day <= x.to);
const tripDates = (x) => {
  const y = (d) => (d.slice(0, 4) !== today().slice(0, 4) ? ` ${d.slice(0, 4)}` : '');
  return x.from === x.to ? shortDate(x.from) + y(x.from) : `${shortDate(x.from)}${x.from.slice(0, 4) !== x.to.slice(0, 4) ? y(x.from) : ''} – ${shortDate(x.to)}${y(x.to)}`;
};
const tripBills = (id) => inScope(data().list).filter((b) => b.trip === id);

export function tripsCard() {
  const list = [...trips()].sort((a, b) => b.from.localeCompare(a.from));
  return `<div class="card pad">
    <div class="card-head"><h2>🧳 ${t('trips')}</h2><button class="link" data-act="trip-new">＋ ${t('add')}</button></div>
    ${
      list.length
        ? `<div class="cat-list">${list
            .map((x) => {
              const items = expOf(tripBills(x.id));
              return `<div class="cat-row" data-act="trip-open" data-id="${x.id}">${catIcon({ emoji: x.emoji, bg: '#d6ecff' })}
            <div class="mid"><div class="t1"><span class="nm">${esc(x.name)}</span><b>${money(items.reduce((s, b) => s + b.amountUSD, 0))}</b></div>
            <div class="t2">${tripDates(x)} · ${items.length} ${t('bills_count')}</div></div></div>`;
            })
            .join('')}</div>`
        : `<p class="t2">${t('tripsHint')}</p>`
    }
  </div>`;
}

function openTrip(id) {
  openPage(
    () => {
      const x = tripById(id);
      return x ? `${esc(x.emoji)} ${esc(x.name)}` : '';
    },
    () => {
      const x = tripById(id);
      if (!x) return '';
      const items = tripBills(id);
      const by = Object.entries(sumBy(expOf(items))).sort((a, b) => b[1] - a[1]);
      const free = S.all().filter((b) => b.type === 'expense' && !b.trip && b.date.slice(0, 10) >= x.from && b.date.slice(0, 10) <= x.to).length;
      return `<p class="t2 center">${tripDates(x)}</p>
        ${H.summaryCard(items, '', true)}
        ${by.length ? `<div class="card pad"><h2>${t('expense')}</h2>${by.map(([k, v]) => catLine(k, `<b>${money(v)}</b>`)).join('')}</div>` : ''}
        ${free ? `<button class="secondary" data-act="trip-fill" data-id="${id}">＋ ${t('tripAddAll', { n: free })}</button>` : ''}
        ${items.length ? H.groupByDay(items) : `<div class="empty small">${t('tripEmpty')}</div>`}
        <div class="ed-more"><button class="secondary" data-act="trip-edit" data-id="${id}">${t('edit')}</button><button class="secondary danger-text" data-act="trip-delete" data-id="${id}">${t('delete')}</button></div>`;
    },
  );
}
on('trip-open', (d) => openTrip(d.id));
on('trip-fill', async (d) => {
  const x = tripById(d.id);
  const list = S.all().filter((b) => b.type === 'expense' && !b.trip && b.date.slice(0, 10) >= x.from && b.date.slice(0, 10) <= x.to);
  if (!list.length || !(await confirmBox(t('tripAddAllConfirm', { n: list.length, name: x.name })))) return;
  S.saveMany(list.map((b) => ({ ...b, trip: x.id })));
  toast(`✓ ${list.length}`);
  refreshPages();
});
on('trip-delete', async (d) => {
  if (!(await confirmBox(t('deleteTrip')))) return;
  const marked = S.all().filter((b) => b.trip === d.id);
  if (marked.length) S.saveMany(marked.map((b) => ({ ...b, trip: '' })));
  S.saveSetting('trips', trips().filter((x) => x.id !== d.id));
  closePage();
});

const TRIP_EMOJI = ['🧳', '✈️', '🏖️', '🏔️', '🗼', '🗽', '🏯', '🕌', '🎢', '🎉', '💒', '🎄', '🏕️', '🚗', '🛳️', '🇰🇿', '🇨🇳', '🇯🇵', '🇺🇸'];
const tf = { id: null, name: '', emoji: '🧳', from: '', to: '' };
function openTripForm(id) {
  const x = id && tripById(id);
  Object.assign(tf, x ? { ...x } : { id: null, name: '', emoji: '🧳', from: today(), to: addDays(today(), 7) });
  openPage(
    () => (tf.id ? t('edit') : t('newTrip')),
    () => `<div class="cf-preview">${catIcon({ emoji: tf.emoji, bg: '#d6ecff' }, 'ico huge')}<b>${esc(tf.name || '…')}</b></div>
      <label class="f-label">${t('tripName')}<input class="field" value="${esc(tf.name)}" maxlength="40" data-act="tf-name" data-focus="tf-name" placeholder="${t('tripNameHint')}"></label>
      <div class="two"><label class="f-label">${t('from')}<input class="field" type="date" value="${tf.from}" data-act="tf-from"></label>
      <label class="f-label">${t('to')}<input class="field" type="date" value="${tf.to}" data-act="tf-to"></label></div>
      <p class="t2">${t('tripAutoHint')}</p>
      <p class="f-label">${t('icon')}</p>
      <div class="emoji-grid">${TRIP_EMOJI.map((e) => `<button class="${tf.emoji === e ? 'on' : ''}" data-act="tf-emoji" data-v="${e}">${e}</button>`).join('')}
        <input class="field emoji-in" placeholder="✏️" maxlength="4" data-act="tf-emoji-in" aria-label="${t('icon')}"></div>`,
    { footer: () => `<button class="primary wide-btn" data-act="tf-save">${t('save')}</button>` },
  );
}
on('trip-new', () => openTripForm(null));
on('trip-edit', (d) => openTripForm(d.id));
onInput('tf-name', (el) => (tf.name = el.value));
onChangeAct('tf-from', (el) => {
  tf.from = el.value;
  if (tf.to < tf.from) tf.to = tf.from;
  refreshPages();
});
onChangeAct('tf-to', (el) => ((tf.to = el.value), refreshPages()));
on('tf-emoji', (d) => ((tf.emoji = d.v), refreshPages()));
onChangeAct('tf-emoji-in', (el) => {
  const m = el.value.match(EMOJI_RE);
  if (m) tf.emoji = m[0];
  refreshPages();
});
on('tf-save', () => {
  const name = tf.name.trim();
  if (!name || !tf.from || !tf.to) return toast(t('tripNeedName'));
  const x = { id: tf.id || uuid(), name, emoji: tf.emoji, from: tf.from <= tf.to ? tf.from : tf.to, to: tf.from <= tf.to ? tf.to : tf.from };
  const list = trips();
  S.saveSetting('trips', tf.id ? list.map((y) => (y.id === x.id ? x : y)) : [...list, x]);
  closePage();
  if (!tf.id) openTrip(x.id);
});

// ---------- 5. same period a year earlier (Stats: month and year) ----------
const lastYear = (d) => `${Number(d.slice(0, 4)) - 1}${d.slice(4)}`;
export function yoyCard([a, b], mode) {
  if (mode !== 'month' && mode !== 'year') return '';
  const partial = b > today() && a <= today();
  const end = partial ? today() : b;
  const pa = lastYear(a);
  const pb = lastYear(end);
  const list = inScope(data().list).filter((x) => !x.excluded);
  const within = (s, e) => list.filter((x) => x.date.slice(0, 10) >= s && x.date.slice(0, 10) <= e);
  const cur = within(a, end);
  const prev = within(pa, pb);
  if (!prev.length) return '';
  const tc = totals(cur);
  const tp = totals(prev);
  const nowBy = sumBy(expOf(cur));
  const thenBy = sumBy(expOf(prev));
  const changes = [...new Set([...Object.keys(nowBy), ...Object.keys(thenBy)])]
    .map((k) => ({ k, now: nowBy[k] || 0, then: thenBy[k] || 0 }))
    .map((x) => ({ ...x, d: x.now - x.then }))
    .filter((x) => Math.abs(x.d) >= 1)
    .sort((x, y) => Math.abs(y.d) - Math.abs(x.d))
    .slice(0, 5);
  const label = mode === 'month' ? monthLabel(pa.slice(0, 7)) : pa.slice(0, 4);
  const delta = (now, then, goodUp) => {
    if (!then) return '';
    const p = ((now - then) / then) * 100;
    if (Math.abs(p) < 0.5) return '';
    return `<em class="delta ${p > 0 === goodUp ? 'good' : 'bad'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(0)}%</em>`;
  };
  return `<div class="card pad">
    <h2>📆 ${t('yoy', { p: label })}</h2>
    ${partial ? `<p class="t2">${t('yoySameDays', { d: `${shortDate(pa)} – ${shortDate(pb)}` })}</p>` : ''}
    <div class="sm-row"><span class="nm">${t('expense')}</span><small class="muted">${money(tp.exp)} →</small><b>${money(tc.exp)}</b>${delta(tc.exp, tp.exp, false)}</div>
    <div class="sm-row"><span class="nm">${t('income')}</span><small class="muted">${money(tp.inc)} →</small><b>${money(tc.inc)}</b>${delta(tc.inc, tp.inc, true)}</div>
    ${changes.length ? `<p class="f-label">${t('biggestChanges')}</p>${changes.map((x) => catLine(x.k, `<small class="muted">${money(x.then)} →</small><b class="${x.d > 0 ? 'expense' : 'income'}">${money(x.now)}</b>`)).join('')}` : ''}
  </div>`;
}
