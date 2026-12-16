// Shared helpers, app state, action registry and the page (sub-screen) system.
import * as S from './store.js';
import { t, catName } from './i18n.js';
import { catList, findCat } from './categories.js';
import { svgIcon, inkFor, hasIcon } from './caticons.js';
import { rate } from './rates.js';

export const $ = (sel, el = document) => el.querySelector(sel);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Amounts are stored in US dollars; they are shown in the main currency chosen in Settings.
export const SYM = { USD: '$', CNY: '¥', JPY: 'JP¥', KZT: '₸', EUR: '€', GBP: '£', RUB: '₽' };
const NO_CENTS = new Set(['JPY', 'KZT']);
export const mainCur = () => getPrefs().mainCurrency || 'USD';
export const conv = (usd) => (mainCur() === 'USD' ? usd : usd * rate(mainCur()));
const fmtNum = (v, cur, compact) =>
  Math.abs(v).toLocaleString('en-US', NO_CENTS.has(cur) || (compact && Math.abs(v) >= 10000) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// money(usd) -> "$1,234.50" in the main currency; sign: '-' / '+' / auto
export const money = (usd, sign = 'auto') => {
  const v = conv(usd);
  const s = sign === 'auto' ? (v < 0 ? '-' : '') : sign;
  return s + SYM[mainCur()] + fmtNum(v, mainCur());
};
export const big = (usd) => {
  const v = conv(usd);
  return (v < 0 ? '-' : '') + SYM[mainCur()] + fmtNum(v, mainCur(), true);
};
export const num = (usd) => fmtNum(conv(usd), mainCur());
// An amount in its own currency, e.g. "¥88.00"
export const orig = (amount, cur) =>
  (SYM[cur] || cur + ' ') + (NO_CENTS.has(cur) ? Math.abs(amount).toLocaleString('en-US', { maximumFractionDigits: 2 }) : fmtNum(amount, cur));
export const fromMain = (v) => (mainCur() === 'USD' ? v : Math.round((v / rate(mainCur())) * 100) / 100);
export const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const nowStr = () => {
  const d = new Date();
  return `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const today = () => nowStr().slice(0, 10);
export const ymNow = () => nowStr().slice(0, 7);
export const addDays = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n));
};
export const addMonths = (ym, n) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
export const daysInMonth = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};
export const uuid = () =>
  crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => ((Math.random() * 16) | (c === 'x' ? 0 : 8)).toString(16));
export const short = (usd, lang) => {
  const n = conv(usd);
  const a = Math.abs(n);
  if (lang === 'zh' && a >= 10000) return (n / 10000).toFixed(a >= 100000 ? 0 : 1) + '万';
  if (a >= 1000) return (n / 1000).toFixed(a >= 10000 ? 0 : 1) + 'k';
  return String(Math.round(n));
};

// ---------- device preferences (not synced) ----------
const PREF_KEY = 'fl_prefs';
const DEFAULT_PREFS = { theme: 'auto', defaultCurrency: 'USD', mainCurrency: 'USD', features: { ai: true, calendar: true, split: true }, pinHash: '' };
let prefs = (() => {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY)) || {};
    return { ...DEFAULT_PREFS, ...p, features: { ...DEFAULT_PREFS.features, ...(p.features || {}) } };
  } catch {
    return { ...DEFAULT_PREFS };
  }
})();
export const getPrefs = () => prefs;
export function setPref(key, value) {
  prefs = { ...prefs, [key]: value };
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
}
export const feature = (k) => prefs.features[k] !== false;

export function applyTheme() {
  const th = prefs.theme;
  document.documentElement.dataset.theme = th === 'auto' ? '' : th;
  const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#17151f' : '#f3edfc');
}

// ---------- app state ----------
export const state = {
  me: null,
  view: 'bills',
  month: ymNow(),
  scope: localStorage.getItem('fl_scope') || 'all', // all | nail | wanting
  query: '',
  searchOpen: false,
  billsMode: 'list', // list | calendar
  day: null, // selected day in calendar
  statsMode: 'month', // month | year | all | custom
  statsMonth: ymNow(),
  statsYear: ymNow().slice(0, 4),
  from: addDays(today(), -29),
  to: today(),
  trend: 'exp',
  dist: 'exp',
};
export function setScope(s) {
  state.scope = s;
  localStorage.setItem('fl_scope', s);
}
export const partnerOf = (m) => (m === 'nail' ? 'wanting' : 'nail');
export const memberName = (id) => S.MEMBERS[id]?.name || id;
export const inScope = (list, scope = state.scope) => (scope === 'all' ? list : list.filter((x) => x.user === scope));

// ---------- categories ----------
export const cats = (type, opts) => catList(type, S.getSettings(), opts);
export const cat = (type, key) => findCat(type, key, S.getSettings());
// Which drawn icon a category shows: one picked in the editor ("i:<id>"), or its default
// drawing while it still has its original emoji. Otherwise null (an emoji the family chose).
export const catIconId = (c) => {
  if (!c || c.initials) return null;
  if (typeof c.emoji === 'string' && c.emoji.startsWith('i:')) return hasIcon(c.emoji.slice(2)) ? c.emoji.slice(2) : null;
  return c.icon && hasIcon(c.icon) && (!c.emoji || c.emoji === c.defEmoji) ? c.icon : null;
};
export const catIcon = (c, cls = 'ico') => {
  const id = catIconId(c);
  if (id) return `<span class="${cls} drawn" style="background:${c.bg};color:${inkFor(c.bg)};--ci-bg:${c.bg}">${svgIcon(id)}</span>`;
  return `<span class="${cls}" style="background:${c.bg}">${c.initials ? `<small>${esc(c.emoji)}</small>` : esc(c.emoji)}</span>`;
};
// Small inline mark before a category name in titles and lines of text.
export const catGlyph = (c) => {
  const id = catIconId(c);
  // sized inline so it also works in the printed report, which has its own styles
  if (id) return svgIcon(id, 'cglyph').replace('<svg ', `<svg style="width:1.15em;height:1.15em;vertical-align:-.22em;color:${inkFor(c.bg)}" `);
  return c && !c.initials && c.emoji ? esc(c.emoji) : '';
};
// For plain text only (a <select> option): the emoji the family chose, nothing for a drawn icon.
export const catEmojiText = (c) => (c && !c.initials && c.emoji && !catIconId(c) ? c.emoji + ' ' : '');
export { catName };

// ---------- derived data cache ----------
let cache = null;
export function invalidate() {
  cache = null;
}
export function data() {
  if (cache) return cache;
  const list = S.all().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const tagFreq = {};
  for (const x of list) {
    if (!x.tag) continue;
    const k = `${x.type}|${x.category}`;
    (tagFreq[k] ||= {})[x.tag] = (tagFreq[k][x.tag] || 0) + 1;
  }
  const months = [...new Set(list.map((x) => x.date.slice(0, 7)))];
  const years = [...new Set(months.map((m) => m.slice(0, 4)))];
  if (!years.includes(today().slice(0, 4))) years.unshift(today().slice(0, 4));
  cache = { list, tagFreq, months, years };
  return cache;
}

export function totals(list) {
  let exp = 0, inc = 0, n = 0;
  for (const x of list) {
    if (x.excluded) continue;
    n++;
    if (x.type === 'expense') exp += x.amountUSD;
    else inc += x.amountUSD;
  }
  return { exp, inc, bal: inc - exp, n };
}

export function tagsFor(type, category) {
  const k = `${type}|${category}`;
  const fromData = Object.entries(data().tagFreq[k] || {})
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag);
  const extra = S.getSettings().tags?.[k] || [];
  return [...new Set([...extra, ...fromData])].slice(0, 24);
}

// ---------- action registry ----------
export const actions = {};
export const changes = {};
export const inputs = {};
export const on = (name, fn) => (actions[name] = fn);
export const onChangeAct = (name, fn) => (changes[name] = fn);
export const onInput = (name, fn) => (inputs[name] = fn);
export const hooks = { renderMain: () => {}, renderNav: () => {} };

// ---------- UI bits ----------
export const ICONS = {
  bills: '<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8h6M9 12h6"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  budget: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 6"/></svg>',
  me: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6.5 3h7.5l4.5 4.5V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M13.5 3v5h5"/><path d="M8.5 12.5h7M8.5 15.5h7M8.5 18.5h4"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  clip: '<svg viewBox="0 0 24 24"><path d="M19.5 11.5l-7.6 7.6a4.6 4.6 0 01-6.5-6.5l8-8a3 3 0 014.3 4.3l-8 8a1.5 1.5 0 01-2.1-2.1l7.3-7.3"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
  chevron: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.8h4V7M7 7l1 12.5h8L17 7"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/></svg>',
};

export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 1700);
  setTimeout(() => el.remove(), 2100);
}

export function download(name, data, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1500);
}

export function seg(act, cur, opts, cls = '') {
  return `<div class="seg ${cls}">${opts.map(([v, l]) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${l}</button>`).join('')}</div>`;
}

export function scopeSeg() {
  const me = state.me;
  const p = partnerOf(me);
  return seg('scope', state.scope, [
    ['all', t('together')],
    [me, `${S.MEMBERS[me].avatar} ${memberName(me)}`],
    [p, `${S.MEMBERS[p].avatar} ${memberName(p)}`],
  ], 'scope-seg');
}

// ---------- pages (full-screen sub-screens that slide up) ----------
const pages = [];

export function openPage(title, render, opts = {}) {
  const el = document.createElement('div');
  el.className = 'sheet page';
  document.body.appendChild(el);
  const pg = { el, title, render, ...opts };
  pages.push(pg);
  drawPage(pg);
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  return pg;
}

function drawPage(pg) {
  const old = pg.el.querySelector('.ed-scroll');
  const scroll = old ? old.scrollTop : 0;
  const active = document.activeElement;
  const focusKey = active && pg.el.contains(active) ? active.dataset.focus : null;
  pg.el.innerHTML = `<div class="sheet-panel">
    <div class="ed-top"><button class="icon-btn round" data-act="page-back">${ICONS.back}</button><b>${pg.title()}</b><span class="top-right">${pg.action ? pg.action() : ''}</span></div>
    <div class="ed-scroll">${pg.render()}</div>
    ${pg.footer ? `<div class="ed-bottom">${pg.footer()}</div>` : ''}
  </div>`;
  pg.el.querySelector('.ed-scroll').scrollTop = scroll;
  if (focusKey) pg.el.querySelector(`[data-focus="${focusKey}"]`)?.focus();
  pg.after?.(pg.el);
}

export function refreshPages() {
  for (const pg of pages) drawPage(pg);
}
export const topPage = () => pages[pages.length - 1];

export function closePage() {
  const pg = pages.pop();
  if (!pg) return;
  pg.el.classList.remove('show');
  pg.onClose?.();
  setTimeout(() => pg.el.remove(), 260);
  if (!document.querySelector('.sheet.show:not(.page)') && !pages.length) document.body.classList.remove('sheet-open');
}
on('page-back', () => closePage());

export function confirmBox(msg) {
  return Promise.resolve(window.confirm(msg));
}
