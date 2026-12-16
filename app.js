import * as S from './store.js';
import { t, getLang, setLang, LANGS, catName, allCatNames, monthLabel, dayLabel, shortMonth, shortDate, weekHead, dateWords, parseDayQuery } from './i18n.js';
import { CHART_COLORS, groupCats } from './categories.js';
import { initExtras, budgetAlert, monthSummary, goalsCard, tripsCard, yoyCard, tripFor, tripById } from './extras.js';
import { CURRENCIES, toUSD, refreshRates } from './rates.js';
import {
  $, esc, money, big, num, orig, conv, fromMain, mainCur, SYM, pad, nowStr, today, ymNow, addDays, addMonths, daysInMonth, uuid, short,
  state, setScope, partnerOf, memberName, inScope, cats, cat, catIcon, catGlyph, data, invalidate, totals, tagsFor,
  actions, changes, inputs, on, onChangeAct, onInput, hooks, ICONS, toast, seg, scopeSeg,
  openPage, refreshPages, closePage, feature, applyTheme, getPrefs,
} from './util.js';
import { openAI } from './ai.js';
import { shown, translationOf } from './translate.js';
import { svgIcon } from './caticons.js';
import { viewMe, openCategories, openBudgetEditor, budgetFor } from './settings.js';
import { runRecurring, cleanRule, nextDate } from './recurring.js';
import { initLock } from './lock.js';
import './export.js';

// ---------- boot ----------
async function boot() {
  setLang(getLang());
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  await S.init();
  S.onChange(() => {
    invalidate();
    hay = new Map();
    if (state.me) {
      renderMain();
      refreshPages();
      if (ed) renderEditor();
    }
  });
  S.onSynced(async () => {
    const n = await runRecurring();
    if (n) toast(`🔁 ${t('recurringAdded')}: ${n}`);
  });
  state.me = await S.currentMember();
  if (state.scope !== 'all' && !S.MEMBERS[state.scope]) setScope('all');
  refreshRates().then((changed) => changed && state.me && renderMain());
  S.onSessionLost(() => hooks.signedOut());
  if (state.me) {
    startApp();
    S.verifySession();
  } else renderLogin();
  initLock(async () => {
    await S.signOut();
    state.me = null;
    renderLogin();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
}

function startApp() {
  document.body.className = 'in-app';
  $('#app').innerHTML = `<main id="main"></main><nav id="nav"></nav>`;
  renderNav();
  renderMain();
  S.startSync();
  initPullRefresh();
}

// ---------- Pull down from the top of a main screen to refresh ----------
// Sends what is waiting, fetches the other person's new bills and today's rates, and loads a
// newer version of the app if there is one. Never takes longer than 12 s (then says so).
let appVersion = null;
const swVersion = () => fetch('./sw.js', { cache: 'no-store' }).then((r) => r.text()).then((x) => x.match(/fl-v\d+/)?.[0] || null);
async function refreshAll() {
  if (!navigator.onLine) return 'offline';
  await S.flush();
  try {
    const v = await swVersion();
    if (v && appVersion && v !== appVersion) {
      // a newer version: let its offline worker take over (up to 4 s), then reload.
      // Everything is kept on the phone and in the cloud.
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await new Promise((r) => {
          const tm = setTimeout(r, 4000);
          navigator.serviceWorker.addEventListener('controllerchange', () => (clearTimeout(tm), r()), { once: true });
          reg.update().catch(r);
        });
      }
      location.reload();
      return 'reload';
    }
  } catch {}
  await S.pull();
  await refreshRates(true);
  renderMain();
  refreshPages();
  const st = S.getStatus();
  return st.netFail ? 'slow' : st.error ? 'fail' : 'ok';
}
function initPullRefresh() {
  if (document.querySelector('.ptr')) return;
  swVersion().then((v) => (appVersion = v), () => {});
  const ind = document.createElement('div');
  ind.className = 'ptr';
  ind.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4.5h-4.5"/></svg>';
  document.body.appendChild(ind);
  const READY = 64;
  let y0 = null, x0 = 0, dist = 0, busy = false;
  const main = () => $('#main');
  const blocked = (el) =>
    !document.body.classList.contains('in-app') || document.body.classList.contains('sheet-open') || document.querySelector('.sheet') || el.closest?.('input, textarea, select');
  const show = (d) => {
    ind.style.transition = main().style.transition = 'none';
    ind.style.opacity = Math.min(1, d / READY);
    ind.style.transform = `translate(-50%, ${d - 46}px) rotate(${d * 4}deg)`;
    ind.classList.toggle('ready', d >= READY);
    main().style.transform = d ? `translateY(${d * 0.45}px)` : '';
  };
  const reset = () => {
    dist = 0;
    ind.classList.remove('spin', 'ready');
    ind.style.transition = main().style.transition = 'transform .25s, opacity .25s';
    ind.style.transform = 'translate(-50%, -46px)';
    ind.style.opacity = 0;
    main().style.transform = '';
  };
  const run = async () => {
    busy = true;
    ind.style.transition = main().style.transition = 'transform .2s';
    ind.style.transform = 'translate(-50%, 16px)';
    ind.classList.add('spin');
    main().style.transform = 'translateY(30px)';
    const t0 = Date.now();
    let res;
    try {
      res = await Promise.race([refreshAll(), new Promise((r) => setTimeout(() => r('slow'), 12000))]);
    } catch {
      res = 'fail';
    }
    if (res === 'reload') return;
    await new Promise((r) => setTimeout(r, Math.max(0, 500 - (Date.now() - t0)))); // let the spinner be seen
    busy = false;
    reset();
    toast(res === 'ok' ? '✓ ' + t('refreshed') : res === 'offline' ? '📴 ' + t('syncOffline') : '🐢 ' + t('syncSlow'));
  };
  document.addEventListener('touchstart', (e) => {
    y0 = !busy && window.scrollY <= 0 && e.touches.length === 1 && !blocked(e.target) ? e.touches[0].clientY : null;
    if (y0 !== null) x0 = e.touches[0].clientX;
    dist = 0;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
    if (window.scrollY > 0 || (!dist && Math.abs(dx) > Math.abs(dy))) {
      y0 = null;
      if (dist) reset();
      return;
    }
    dist = Math.max(0, Math.min(110, dy * 0.55));
    show(dist);
  }, { passive: true });
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    if (dist >= READY) run();
    else if (dist) reset();
  };
  document.addEventListener('touchend', end);
  document.addEventListener('touchcancel', () => {
    y0 = null;
    if (dist && !busy) reset();
  });
}
hooks.renderMain = () => renderMain();
hooks.renderNav = () => renderNav();
hooks.signedOut = () => {
  state.me = null;
  login.member = null;
  renderLogin();
};

// ---------- login ----------
const login = { member: null, mode: 'signin' };
function langSelect(cls = '') {
  return `<select class="pill-select ${cls}" data-act="lang-select" aria-label="Language">${LANGS.map(([v, l]) => `<option value="${v}" ${getLang() === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
}
function renderLogin(error = '') {
  document.body.className = 'login';
  const m = login.member;
  const creating = login.mode === 'create';
  $('#app').innerHTML = `
    <div class="login-wrap">
      <div class="login-lang">${langSelect()}</div>
      <img class="login-icon" src="icons/icon-512.png" alt="">
      <h1>${t('appName')}</h1>
      <p class="muted">${t('choose')}</p>
      <div class="who">
        ${Object.values(S.MEMBERS)
          .map((p) => `<button class="who-card ${m === p.id ? 'on' : ''}" data-act="pick-member" data-id="${p.id}">
              <span class="avatar big" style="background:${p.bg}">${p.avatar}</span><b>${p.name}</b><small>${p.id}</small></button>`)
          .join('')}
      </div>
      ${
        m
          ? `<form class="login-form" id="login-form" autocomplete="on">
          <label>${t('login')}<input name="username" value="${m}" readonly autocomplete="username"></label>
          <label>${creating ? t('createPassword') : t('password')}<input name="pw" type="password" required minlength="6" autocomplete="${creating ? 'new-password' : 'current-password'}"></label>
          ${creating ? `<label>${t('confirmPassword')}<input name="pw2" type="password" required minlength="6" autocomplete="new-password"></label>` : ''}
          ${error ? `<div class="error">${esc(error)}</div>` : ''}
          <button class="primary" type="submit">${creating ? t('createPassword') : t('signIn')}</button>
          ${S.CLOUD ? '' : `<button class="link" type="button" data-act="toggle-login-mode">${creating ? t('haveAccount') : t('firstTime')}</button>`}
        </form>`
          : ''
      }
      ${!S.CLOUD ? `<p class="muted small">${t('localMode')}</p>` : ''}
    </div>`;
}
on('pick-member', (d) => {
  login.member = d.id;
  login.mode = S.CLOUD || localStorage.getItem('fl_pw_' + d.id) ? 'signin' : 'create';
  renderLogin();
  setTimeout(() => $('#login-form input[name=pw]')?.focus(), 50);
});
on('toggle-login-mode', () => {
  login.mode = login.mode === 'create' ? 'signin' : 'create';
  renderLogin();
});
onChangeAct('lang-select', (el) => {
  setLang(el.value);
  if (state.me) {
    renderNav();
    renderMain();
    refreshPages();
  } else renderLogin();
});

async function onLogin(form) {
  const f = new FormData(form);
  const pw = f.get('pw');
  const btn = form.querySelector('.primary');
  if (pw.length < 6) return renderLogin(t('pwShort'));
  try {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>`;
    if (login.mode === 'create') {
      if (pw !== f.get('pw2')) return renderLogin(t('pwMismatch'));
      await S.signUp(login.member, pw);
    } else await S.signIn(login.member, pw);
    state.me = login.member;
    setScope('all');
    startApp();
    toast(`${t('welcome')}, ${memberName(state.me)}!`);
  } catch (err) {
    const msg = String(err.message || err);
    if (/already|exists/i.test(msg)) {
      login.mode = 'signin';
      renderLogin(t('haveAccount'));
    } else if (/invalid login|wrong|no-account/i.test(msg)) renderLogin(t('wrongPw'));
    else if (S.isNetErr(err)) renderLogin(t('loginNet'));
    else renderLogin(msg);
  }
}

// ---------- navigation ----------
function renderNav() {
  const item = (v) => `<button class="nav-item ${state.view === v ? 'on' : ''}" data-act="view" data-v="${v}">${ICONS[v]}<span>${t(v)}</span></button>`;
  const st = S.getStatus();
  const warn = S.CLOUD && (!st.online || st.pending || st.error);
  $('#nav').innerHTML = `
    <div class="nav-bar">${item('bills')}${item('stats')}
      <button class="fab" data-act="add" aria-label="${t('add')}">${ICONS.plus}</button>
      ${item('budget')}${item('me')}${warn ? '<i class="nav-dot"></i>' : ''}</div>`;
}
on('view', (d) => {
  state.view = d.v;
  renderNav();
  renderMain();
  window.scrollTo(0, 0);
});
on('scope', (d) => {
  setScope(d.v);
  renderMain();
});
on('add', () => openEditor(null));

const aiPill = () => (feature('ai') ? `<button class="ai-pill" data-act="ai">✨ AI</button>` : '');

// One short line under the title, only when something is not on the server yet or the internet is bad.
function syncPill() {
  const st = S.getStatus();
  if (!st.cloud) return '';
  const n = st.pending + st.pendingSettings;
  const wait = n ? ` · ${t('syncWaiting', { n })}` : '';
  if (!st.online) return `<button class="sync-pill off" data-act="sync-now">📴 ${t('syncOffline')}${wait}</button>`;
  if (!n) return '';
  if (st.sending) return `<div class="sync-pill"><span class="spinner"></span> ${t('syncSending', { n })}</div>`;
  if (st.error) return `<button class="sync-pill err" data-act="sync-now">⚠️ ${t('syncFailed', { n })} · ${t('retry')}</button>`;
  if (st.netFail) return `<button class="sync-pill off" data-act="sync-now">🐢 ${t('syncSlow')}${wait} · ${t('retry')}</button>`;
  return `<div class="sync-pill"><span class="spinner"></span> ${t('syncSending', { n })}</div>`;
}
on('sync-now', () => {
  toast(t('syncTrying'));
  S.flush().then(() => S.pull());
});

function header(title, right = '', sub = '', scope = true) {
  return `<header class="top">
    <div class="top-row"><h1>${title}</h1><div class="top-btns">${right}</div></div>
    ${syncPill()}
    ${scope ? scopeSeg() : ''}
    ${sub}
  </header>`;
}

function renderMain() {
  const main = $('#main');
  if (!main) return;
  const y = window.scrollY;
  const active = document.activeElement;
  const focusKey = active && main.contains(active) ? active.dataset.focus : null;
  const caret = focusKey ? active.selectionStart : null;
  main.innerHTML = { bills: viewBills, stats: viewStats, budget: viewBudget, me: viewMe }[state.view]();
  window.scrollTo(0, y);
  if (focusKey) {
    const el = main.querySelector(`[data-focus="${focusKey}"]`);
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(caret, caret);
      } catch {}
    }
  }
  renderNav();
}

// ---------- shared bits ----------
// Amount of a bill in the main currency (exact when the bill is in that currency).
const billMain = (x) => (x.currency === mainCur() ? x.amount : conv(x.amountUSD));
const fmtMain = (v) => SYM[mainCur()] + v.toLocaleString('en-US', ['JPY', 'KZT'].includes(mainCur()) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function billRow(x, showDate = false) {
  const c = cat(x.type, x.category);
  const p = S.MEMBERS[x.user];
  const other = x.currency !== mainCur() ? orig(x.amount, x.currency) : '';
  return `<div class="bill ${x.excluded ? 'excluded' : ''}" data-act="open" data-id="${x.id}">
    ${catIcon(c)}
    <div class="mid">
      <div class="t1"><span class="nm">${esc(catName(c))}</span>${x.tag ? `<span class="tag">${esc(shown(x, x.tag))}</span>` : ''}${x.receipts?.length ? `<i class="clip">${ICONS.clip}</i>` : ''}</div>
      <div class="t2">${S.CLOUD && S.isPending(x.id) ? `<i class="pend" title="${t('pending')}">⏳</i>` : ''}${showDate ? shortDate(x.date.slice(0, 10)) + ' ' : ''}${x.date.slice(11)}${state.scope === 'all' && p ? ' · ' + p.avatar + ' ' + p.name : ''}</div>
      ${x.note ? `<div class="b-note">${esc(shown(x, x.note))}</div>` : ''}
    </div>
    <div class="right">
      <div class="amt ${x.type}">${x.type === 'expense' ? '-' : '+'}${fmtMain(billMain(x))}</div>
      ${other ? `<div class="t2">${other}</div>` : ''}
    </div>
  </div>`;
}

function groupByDay(list) {
  const out = [];
  let cur = null;
  for (const x of list) {
    const d = x.date.slice(0, 10);
    if (!cur || cur.day !== d) out.push((cur = { day: d, items: [] }));
    cur.items.push(x);
  }
  return out
    .map((g) => {
      const tt = totals(g.items);
      return `<section class="day">
        <div class="day-head"><b>${dayLabel(g.day)}</b><span>${tt.exp ? `<em class="expense">-${money(tt.exp)}</em>` : ''}${tt.inc ? ` <em class="income">+${money(tt.inc)}</em>` : ''}</span></div>
        <div class="card list">${g.items.map((x) => billRow(x)).join('')}</div>
      </section>`;
    })
    .join('');
}

function monthNav(act, ym) {
  return `<div class="month-nav">
    <button class="icon-btn" data-act="${act}" data-d="-1" aria-label="previous">${ICONS.back}</button>
    <label class="month-label">${monthLabel(ym)} ${ICONS.down}<input type="month" value="${ym}" data-act="${act}-pick"></label>
    <button class="icon-btn" data-act="${act}" data-d="1" aria-label="next">${ICONS.next}</button>
  </div>`;
}

// ---------- bills ----------
let hay = new Map();
const TYPE_WORDS = { expense: 'expense 支出 расход шығыс', income: 'income 收入 доход кіріс' };
function haystack(x) {
  let h = hay.get(x.id);
  if (!h) {
    const c = cat(x.type, x.category);
    h = [x.date, dateWords(x.date.slice(0, 10)), allCatNames(c), x.tag, x.note, shown(x, x.tag), shown(x, x.note), memberName(x.user), x.user, x.currency,
      x.amount, x.amount.toFixed(2), x.amountUSD.toFixed(2), TYPE_WORDS[x.type], x.excluded ? t('excluded') : ''].join(' ').toLowerCase();
    hay.set(x.id, h);
  }
  return h;
}
const filters = { type: 'all', category: '', from: '', to: '', min: '', max: '', open: false };
const activeFilters = () => filters.type !== 'all' || filters.category || filters.from || filters.to || filters.min !== '' || filters.max !== '';

function searchResults() {
  const { md, rest } = parseDayQuery(state.query.toLowerCase());
  const tokens = rest.split(/\s+/).filter(Boolean);
  return inScope(data().list).filter((x) => {
    if (md && x.date.slice(5, 10) !== md) return false;
    if (filters.type !== 'all' && x.type !== filters.type) return false;
    if (filters.category && `${x.type}|${x.category}` !== filters.category) return false;
    const d = x.date.slice(0, 10);
    if (filters.from && d < filters.from) return false;
    if (filters.to && d > filters.to) return false;
    const v = billMain(x);
    if (filters.min !== '' && v < Number(filters.min)) return false;
    if (filters.max !== '' && v > Number(filters.max)) return false;
    for (const tok of tokens) {
      const m = tok.match(/^([<>]=?)(\d+(?:\.\d+)?)$/);
      if (m) {
        const n = Number(m[2]);
        if (!(m[1] === '>' ? v > n : m[1] === '>=' ? v >= n : m[1] === '<' ? v < n : v <= n)) return false;
      } else if (!haystack(x).includes(tok)) return false;
    }
    return true;
  });
}

function searchPanel() {
  const opts = ['expense', 'income']
    .flatMap((ty) => cats(ty, { all: true }).map((c) => [`${ty}|${c.key}`, `${ty === 'income' ? '+ ' : ''}${catName(c)}`]));
  return `<div class="search-bar">
      <div class="search">${ICONS.search}<input type="search" enterkeyhint="search" placeholder="${t('searchHint')}" value="${esc(state.query)}" data-act="query" data-focus="query"></div>
      <button class="icon-btn ${filters.open || activeFilters() ? 'on' : ''}" data-act="filters" aria-label="${t('filters')}"><svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg></button>
      <button class="link" data-act="search-close">${t('cancel')}</button>
    </div>
    ${
      filters.open
        ? `<div class="filter-box">
      ${seg('f-type', filters.type, [['all', t('allTypes')], ['expense', t('expense')], ['income', t('income')]], 'full small')}
      <select class="field" data-act="f-cat"><option value="">${t('anyCategory')}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${filters.category === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <div class="two"><label>${t('from')}<input type="date" class="field" value="${filters.from}" data-act="f-from"></label><label>${t('to')}<input type="date" class="field" value="${filters.to}" data-act="f-to"></label></div>
      <div class="two"><label>${t('minAmount').replace('US$', SYM[mainCur()])}<input type="number" inputmode="decimal" class="field" value="${filters.min}" data-act="f-min"></label><label>${t('maxAmount').replace('US$', SYM[mainCur()])}<input type="number" inputmode="decimal" class="field" value="${filters.max}" data-act="f-max"></label></div>
      ${activeFilters() ? `<button class="link" data-act="f-clear">${t('clear')}</button>` : ''}
    </div>`
        : ''
    }`;
}

// pick: on the Bills screen the three totals are buttons that show only expenses, only income, or all
function summaryCard(items, label, plain = false, pick = null) {
  const tt = totals(items);
  const raw = budgetFor(state.scope, state.month);
  const b = raw && { total: raw.total || Object.values(raw.cats || {}).reduce((s, v) => s + v, 0) };
  let budgetBar = '';
  if (!plain && b?.total && !state.searchOpen && state.billsMode !== 'search') {
    const pct = Math.min(100, (tt.exp / b.total) * 100);
    budgetBar = `<div class="mini-budget" data-act="view" data-v="budget">
      <div class="bar"><span style="width:${pct}%" class="${tt.exp > b.total ? 'over' : ''}"></span></div>
      <small>${t('budget')}: ${money(tt.exp)} ${t('of')} ${money(b.total)}</small></div>`;
  }
  return `<div class="card summary">
    ${label ? `<div class="sum-title">${label}</div>` : ''}
    ${
      pick
        ? `<div class="sum-grid pick ${pick !== 'all' ? 'picked' : ''}">
      <button class="${pick === 'expense' ? 'on' : ''}" data-act="sum-type" data-v="expense" aria-pressed="${pick === 'expense'}"><small>${t('expense')}</small><b class="expense">${big(tt.exp)}</b></button>
      <button class="${pick === 'income' ? 'on' : ''}" data-act="sum-type" data-v="income" aria-pressed="${pick === 'income'}"><small>${t('income')}</small><b class="income">${big(tt.inc)}</b></button>
      <button class="${pick === 'all' ? 'on' : ''}" data-act="sum-type" data-v="all" aria-pressed="${pick === 'all'}"><small>${t('balance')}</small><b>${big(tt.bal)}</b></button>
    </div>`
        : `<div class="sum-grid">
      <div><small>${t('expense')}</small><b class="expense">${big(tt.exp)}</b></div>
      <div><small>${t('income')}</small><b class="income">${big(tt.inc)}</b></div>
      <div><small>${t('balance')}</small><b>${big(tt.bal)}</b></div>
    </div>`
    }
    ${budgetBar}
  </div>`;
}

function calendar(items) {
  const ym = state.month;
  const [y, m] = ym.split('-').map(Number);
  const first = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const n = daysInMonth(ym);
  const per = {};
  for (const x of items) {
    if (x.excluded) continue;
    const d = Number(x.date.slice(8, 10));
    (per[d] ||= { exp: 0, inc: 0 })[x.type === 'expense' ? 'exp' : 'inc'] += x.amountUSD;
  }
  const max = Math.max(1, ...Object.values(per).map((v) => v.exp));
  const sel = state.day && state.day.startsWith(ym) ? state.day : today().startsWith(ym) ? today() : null;
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const ds = `${ym}-${pad(d)}`;
    const v = per[d];
    const heat = v ? 0.12 + 0.5 * (v.exp / max) : 0;
    cells += `<button class="cal-day ${ds === sel ? 'on' : ''} ${ds === today() ? 'today' : ''}" data-act="cal-day" data-v="${ds}" style="${v?.exp ? `--heat:${heat}` : ''}">
      <b>${d}</b>${v?.exp ? `<small>${short(v.exp, getLang())}</small>` : ''}${v?.inc ? '<i></i>' : ''}</button>`;
  }
  const dayItems = sel ? items.filter((x) => x.date.startsWith(sel)) : [];
  return `<div class="card pad cal">
      <div class="cal-head">${weekHead().map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells}</div>
    </div>
    ${sel ? (dayItems.length ? groupByDay(dayItems) : `<p class="t2 center">${dayLabel(sel)} — ${t('noBills')}</p>`) : ''}`;
}

function viewBills() {
  const right = `<button class="icon-btn" data-act="search-open" aria-label="${t('search')}">${ICONS.search}</button>
    ${feature('calendar') ? `<button class="icon-btn" data-act="bills-mode" aria-label="${t('calendar')}">${state.billsMode === 'calendar' ? ICONS.list : ICONS.cal}</button>` : ''}
    ${aiPill()}`;
  if (state.searchOpen) {
    const searching = state.query.trim() || activeFilters();
    const res = searching ? searchResults() : [];
    const shown = res.slice(0, state.searchLimit || 200);
    return `${header(t('search'), aiPill(), searchPanel())}
      <div class="content">
        ${
          searching
            ? `${summaryCard(res, `🔎 ${res.length} ${t('found')}`)}
          ${shown.length ? groupByDay(shown) : `<div class="empty">🔍<p>${t('noResults')}</p></div>`}
          ${res.length > shown.length ? `<button class="secondary" data-act="search-more">${t('showMore')} (${res.length - shown.length})</button>` : ''}`
            : `<p class="t2 center tips">${t('searchTips')}</p>`
        }
      </div>`;
  }
  const all = inScope(data().list).filter((x) => x.date.startsWith(state.month));
  const pick = state.billsType || 'all';
  const items = pick === 'all' ? all : all.filter((x) => x.type === pick);
  const calMode = feature('calendar') && state.billsMode === 'calendar';
  return `${header(t('bills'), right, monthNav('month', state.month))}
    <div class="content">
      ${summaryCard(all, '', false, pick)}
      ${budgetAlert()}${monthSummary()}
      ${calMode ? calendar(items) : items.length ? groupByDay(items) : `<div class="empty">🧾<p>${t('noBills')}</p>${pick === 'all' ? `<button class="primary" data-act="add">＋ ${t('add')}</button>` : ''}</div>`}
    </div>`;
}

on('month', (d) => {
  state.month = addMonths(state.month, Number(d.d));
  state.day = null;
  renderMain();
});
onChangeAct('month-pick', (el) => {
  if (!el.value) return;
  state.month = el.value;
  state.day = null;
  renderMain();
});
on('sum-type', (d) => {
  // tap Expense or Income to see only those bills; tap it again (or Balance) to see all
  state.billsType = d.v === 'all' || state.billsType === d.v ? 'all' : d.v;
  navigator.vibrate?.(5);
  renderMain();
});
on('bills-mode', () => {
  state.billsMode = state.billsMode === 'calendar' ? 'list' : 'calendar';
  renderMain();
});
on('cal-day', (d) => {
  state.day = d.v;
  renderMain();
});
on('search-open', () => {
  state.searchOpen = true;
  state.searchLimit = 200;
  renderMain();
  setTimeout(() => $('input[data-act="query"]')?.focus(), 30);
});
on('search-close', () => {
  state.searchOpen = false;
  state.query = '';
  renderMain();
});
on('search-more', () => {
  state.searchLimit = (state.searchLimit || 200) + 300;
  renderMain();
});
on('filters', () => {
  filters.open = !filters.open;
  renderMain();
});
on('f-type', (d) => ((filters.type = d.v), renderMain()));
on('f-clear', () => (Object.assign(filters, { type: 'all', category: '', from: '', to: '', min: '', max: '' }), renderMain()));
onChangeAct('f-cat', (el) => ((filters.category = el.value), renderMain()));
onChangeAct('f-from', (el) => ((filters.from = el.value), renderMain()));
onChangeAct('f-to', (el) => ((filters.to = el.value), renderMain()));
onChangeAct('f-min', (el) => ((filters.min = el.value), renderMain()));
onChangeAct('f-max', (el) => ((filters.max = el.value), renderMain()));
let queryTimer;
onInput('query', (el) => {
  clearTimeout(queryTimer);
  queryTimer = setTimeout(() => {
    state.query = el.value;
    state.searchLimit = 200;
    renderMain();
  }, 220);
});

// ---------- stats ----------
function statsRange() {
  const m = state.statsMode;
  if (m === 'month') return [`${state.statsMonth}-01`, `${state.statsMonth}-${daysInMonth(state.statsMonth)}`];
  if (m === 'year') return [`${state.statsYear}-01-01`, `${state.statsYear}-12-31`];
  if (m === 'custom') return [state.from || '0000-01-01', state.to || '9999-12-31'];
  return ['0000-01-01', '9999-12-31'];
}
const inRange = (list, [a, b]) => list.filter((x) => x.date.slice(0, 10) >= a && x.date.slice(0, 10) <= b);
function prevRange() {
  const m = state.statsMode;
  if (m === 'month') {
    const p = addMonths(state.statsMonth, -1);
    return [`${p}-01`, `${p}-${daysInMonth(p)}`];
  }
  if (m === 'year') return [`${state.statsYear - 1}-01-01`, `${state.statsYear - 1}-12-31`];
  return null;
}
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;

function periodDays(items, [a, b]) {
  const end = b > today() ? today() : b;
  const start = a === '0000-01-01' ? items[items.length - 1]?.date.slice(0, 10) || today() : a;
  return Math.max(1, dayDiff(start, end));
}

function buckets(items, [a, b]) {
  const m = state.statsMode;
  let keyOf, keys, label;
  const span = a === '0000-01-01' ? null : dayDiff(a, b > today() && m !== 'month' ? today() : b);
  if (m === 'month' || (m === 'custom' && span && span <= 62)) {
    const start = m === 'month' ? `${state.statsMonth}-01` : a;
    const n = m === 'month' ? daysInMonth(state.statsMonth) : span;
    keys = Array.from({ length: n }, (_, i) => addDays(start, i));
    keyOf = (x) => x.date.slice(0, 10);
    label = (k) => String(Number(k.slice(8)));
  } else if (m === 'year') {
    keys = Array.from({ length: 12 }, (_, i) => `${state.statsYear}-${pad(i + 1)}`);
    keyOf = (x) => x.date.slice(0, 7);
    label = (k) => shortMonth(k);
  } else {
    const months = [...new Set(items.map((x) => x.date.slice(0, 7)))].sort();
    if (months.length > 30) {
      keyOf = (x) => `${x.date.slice(0, 4)}Q${Math.ceil(Number(x.date.slice(5, 7)) / 3)}`;
      keys = [...new Set(items.map(keyOf))].sort();
      label = (k) => `${k.slice(2, 4)}Q${k.slice(5)}`;
    } else {
      keys = [];
      for (let k = months[0]; k && k <= months[months.length - 1]; k = addMonths(k, 1)) keys.push(k);
      keyOf = (x) => x.date.slice(0, 7);
      label = (k) => (k.endsWith('-01') || k === keys[0] ? `${shortMonth(k)} ${k.slice(2, 4)}` : shortMonth(k));
    }
  }
  const map = new Map(keys.map((k) => [k, { exp: 0, inc: 0 }]));
  for (const x of items) {
    const bk = map.get(keyOf(x));
    if (!bk) continue;
    bk[x.type === 'expense' ? 'exp' : 'inc'] += x.amountUSD;
  }
  return [...map.entries()].map(([k, v]) => ({ key: k, label: label(k), exp: v.exp, inc: v.inc, bal: v.inc - v.exp }));
}

function barChart(rows, mode) {
  const W = 340, H = 180, L = 34, B = 24, T = 16;
  const vals = rows.map((r) => r[mode]);
  const max = Math.max(1, ...vals.map(Math.abs));
  const hasNeg = vals.some((v) => v < 0);
  const minV = hasNeg ? -max : 0;
  const scale = (v) => T + (H - B - T) * (1 - (v - minV) / (max - minV));
  const n = rows.length || 1;
  const slot = (W - L) / n;
  const bw = Math.max(2.5, Math.min(24, slot * 0.6));
  const color = mode === 'exp' ? 'var(--exp)' : mode === 'inc' ? 'var(--inc)' : 'var(--accent)';
  const grid = [0.5, 1].map((f) => minV + (max - minV) * f);
  const showVals = n <= 12;
  const every = n > 16 ? Math.ceil(n / 8) : 1;
  const lang = getLang();
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">
    ${grid.map((g) => `<line x1="${L}" x2="${W}" y1="${scale(g)}" y2="${scale(g)}" class="grid"/><text x="0" y="${scale(g) + 3}" class="axis">${short(g, lang)}</text>`).join('')}
    <line x1="${L}" x2="${W}" y1="${scale(0)}" y2="${scale(0)}" class="base"/>
    ${rows
      .map((r, i) => {
        const v = r[mode];
        const x = L + slot * i + (slot - bw) / 2;
        const y0 = scale(0), y1 = scale(v);
        const top = Math.min(y0, y1), h = Math.max(v ? 1.5 : 0, Math.abs(y1 - y0));
        return `<g><rect x="${x}" y="${top}" width="${bw}" height="${h}" rx="${Math.min(bw / 2.5, h / 2)}" fill="${color}"><title>${r.label}: ${money(v)}</title></rect>
          ${showVals && v ? `<text x="${x + bw / 2}" y="${top - 4}" class="val">${short(v, lang)}</text>` : ''}
          ${i % every === 0 ? `<text x="${x + bw / 2}" y="${H - 7}" class="lbl">${r.label}</text>` : ''}</g>`;
      })
      .join('')}
  </svg>`;
}

function donut(slices, total) {
  const sum = slices.reduce((s, x) => s + x.value, 0) || 1;
  const R = 70, r = 46, cx = 90, cy = 90;
  let a0 = -Math.PI / 2;
  const paths = slices
    .map((s) => {
      const frac = s.value / sum;
      if (frac >= 0.9999) return `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${s.color}" stroke-width="${R - r}"/>`;
      const a1 = a0 + frac * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = (rad, a) => `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
      const d = `M${p(R, a0)} A${R},${R} 0 ${large} 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 ${large} 0 ${p(r, a0)}Z`;
      a0 = a1;
      return `<path d="${d}" fill="${s.color}" class="slice"/>`;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 180 180">${paths}<text x="90" y="85" class="d-small">${t('total')}</text><text x="90" y="104" class="d-big">${short(total, getLang())}</text></svg>`;
}

function statsPeriodBar() {
  const m = state.statsMode;
  let nav = '';
  if (m === 'month') nav = monthNav('smonth', state.statsMonth);
  else if (m === 'year')
    nav = `<div class="month-nav"><button class="icon-btn" data-act="syear" data-d="-1">${ICONS.back}</button><b class="month-label">${state.statsYear}</b><button class="icon-btn" data-act="syear" data-d="1">${ICONS.next}</button></div>`;
  else if (m === 'custom')
    nav = `<div class="two range"><input type="date" class="field" value="${state.from}" data-act="s-from"><input type="date" class="field" value="${state.to}" data-act="s-to"></div>`;
  return `${seg('smode', m, [['month', t('month')], ['year', t('year')], ['all', t('allTime')], ['custom', t('custom')]], 'full small')}${nav}`;
}

function pctBadge(cur, prev, goodWhenUp) {
  if (!prev) return '';
  const p = ((cur - prev) / prev) * 100;
  if (!isFinite(p) || Math.abs(p) < 0.5) return '';
  const up = p > 0;
  return `<em class="delta ${up === goodWhenUp ? 'good' : 'bad'}">${up ? '▲' : '▼'} ${Math.abs(p).toFixed(0)}%</em>`;
}

function viewStats() {
  const range = statsRange();
  const items = inRange(inScope(data().list), range).filter((x) => !x.excluded);
  const tt = totals(items);
  const pr = prevRange();
  const prev = pr ? totals(inRange(inScope(data().list), pr)) : null;
  const days = periodDays(items, range);
  const exps = items.filter((x) => x.type === 'expense' && x.amountUSD > 0);
  const maxE = exps.reduce((m, x) => (!m || x.amountUSD > m.amountUSD ? x : m), null);
  const minE = exps.reduce((m, x) => (!m || x.amountUSD < m.amountUSD ? x : m), null);

  const rows = items.length ? buckets(items, range) : [];
  const trendTitle = { exp: t('expenseTrend'), inc: t('incomeTrend'), bal: t('balanceTrend') }[state.trend];

  const distType = state.dist === 'exp' ? 'expense' : 'income';
  const groups = {};
  for (const x of items) {
    if (x.type !== distType) continue;
    const g = (groups[x.category] ||= { key: x.category, value: 0, n: 0 });
    g.value += x.amountUSD;
    g.n++;
  }
  const sorted = Object.values(groups).sort((a, b) => b.value - a.value);
  const sum = sorted.reduce((s, g) => s + g.value, 0) || 1;
  const top = sorted.slice(0, 7).map((g, i) => ({ ...g, color: CHART_COLORS[i] }));
  const rest = sorted.slice(7).reduce((s, g) => s + g.value, 0);
  const slices = rest > 0 ? [...top, { key: '_other', value: rest, color: '#b8b8c4' }] : top;

  let split = '';
  if (state.scope === 'all') {
    const per = Object.values(S.MEMBERS).map((p) => {
      const mine = items.filter((x) => x.user === p.id);
      return { p, ...totals(mine) };
    });
    split = `<div class="card pad">
      <h2>${t('whoPaid')}</h2>
      <div class="split-bar">${per.map((m) => `<span style="width:${tt.exp ? (m.exp / tt.exp) * 100 : 50}%;background:${m.p.color}"></span>`).join('')}</div>
      ${per
        .map(
          (m) => `<div class="member-row" data-act="scope" data-v="${m.p.id}">
          <span class="avatar" style="background:${m.p.bg}">${m.p.avatar}</span>
          <div class="mid"><b>${m.p.name}</b><div class="t2">${m.n} ${t('bills_count')} · ${tt.exp ? ((m.exp / tt.exp) * 100).toFixed(0) : 0}%</div></div>
          <div class="right"><div class="amt">-${money(m.exp)}</div><div class="t2 income">+${money(m.inc)}</div></div>
        </div>`,
        )
        .join('')}
    </div>`;
  }

  return `${header(t('stats'), aiPill(), statsPeriodBar())}
  <div class="content">
    <div class="tiles">
      <div class="tile"><small>${t('expense')}</small><b>${big(tt.exp)}</b>${prev ? pctBadge(tt.exp, prev.exp, false) : ''}</div>
      <div class="tile"><small>${t('income')}</small><b class="income">${big(tt.inc)}</b>${prev ? pctBadge(tt.inc, prev.inc, true) : ''}</div>
      <div class="tile"><small>${t('balance')}</small><b class="${tt.bal < 0 ? 'expense' : ''}">${big(tt.bal)}</b></div>
      <div class="tile"><small>${t('avgPerDay')}</small><b>${money(tt.exp / days)}</b></div>
    </div>
    ${prev && (prev.exp || prev.inc) ? `<p class="t2 vs">${t('vsPrev')}: ${t('expense')} ${money(prev.exp)} · ${t('income')} ${money(prev.inc)}</p>` : ''}

    <div class="card pad">
      <div class="card-head"><h2>${trendTitle}</h2>${seg('trend', state.trend, [['exp', t('exp')], ['inc', t('inc')], ['bal', t('bal')]], 'small')}</div>
      ${rows.length ? barChart(rows, state.trend) : `<div class="empty small">${t('noBills')}</div>`}
    </div>

    <div class="card pad">
      <div class="card-head"><h2>${t(distType)}</h2>${seg('dist', state.dist, [['exp', t('exp')], ['inc', t('inc')]], 'small')}</div>
      ${
        sorted.length
          ? `<div class="dist">
        ${donut(slices, sum)}
        <div class="legend">${slices.map((s) => `<div><i style="background:${s.color}"></i><span>${esc(s.key === '_other' ? t('other') : catName(cat(distType, s.key)))}</span><b>${((s.value / sum) * 100).toFixed(1)}%</b></div>`).join('')}</div>
      </div>
      <div class="cat-list">
        ${sorted
          .map((g, i) => {
            const c = cat(distType, g.key);
            const pct = (g.value / sum) * 100;
            return `<div class="cat-row" data-act="cat-bills" data-type="${distType}" data-key="${esc(g.key)}">
            ${catIcon(c)}
            <div class="mid">
              <div class="t1"><span class="nm">${esc(catName(c))}</span><b>${money(g.value)}</b></div>
              <div class="t2">${pct.toFixed(1)}% · ${g.n} ${t('bills_count')}</div>
              <div class="bar"><span style="width:${Math.max(1, pct)}%;background:${CHART_COLORS[i] || '#b8b8c4'}"></span></div>
            </div></div>`;
          })
          .join('')}
      </div>`
          : `<div class="empty small">${t('noBills')}</div>`
      }
    </div>
    ${yoyCard(range, state.statsMode)}
    ${split}
    ${maxE ? `<div class="card list extremes">
      <div class="ex-head">${t('max')}</div>${billRow(maxE, true)}
      ${minE && minE !== maxE ? `<div class="ex-head">${t('min')}</div>${billRow(minE, true)}` : ''}
    </div>` : ''}
  </div>`;
}

on('smode', (d) => {
  state.statsMode = d.v;
  if (d.v === 'custom' && !state.from) {
    state.from = addDays(today(), -29);
    state.to = today();
  }
  renderMain();
});
on('smonth', (d) => ((state.statsMonth = addMonths(state.statsMonth, Number(d.d))), renderMain()));
onChangeAct('smonth-pick', (el) => el.value && ((state.statsMonth = el.value), renderMain()));
on('syear', (d) => ((state.statsYear = String(Number(state.statsYear) + Number(d.d))), renderMain()));
onChangeAct('s-from', (el) => ((state.from = el.value), renderMain()));
onChangeAct('s-to', (el) => ((state.to = el.value), renderMain()));
on('trend', (d) => ((state.trend = d.v), renderMain()));
on('dist', (d) => ((state.dist = d.v), renderMain()));
on('cat-bills', (d) => {
  const items = inRange(inScope(data().list), statsRange()).filter((x) => !x.excluded && x.type === d.type && x.category === d.key);
  const c = cat(d.type, d.key);
  openPage(
    () => `${catGlyph(c)} ${esc(catName(c))}`,
    () => `${summaryCard(items)}${groupByDay(items)}`,
  );
});

// ---------- budget ----------
function ring(pct, over) {
  const R = 54, C = 2 * Math.PI * R;
  const p = Math.min(1, pct);
  return `<svg class="ring" viewBox="0 0 130 130"><circle cx="65" cy="65" r="${R}" class="ring-bg"/>
    <circle cx="65" cy="65" r="${R}" class="ring-fg ${over ? 'over' : pct > 0.85 ? 'warn' : ''}" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 65 65)"/></svg>`;
}

function viewBudget() {
  const ym = state.month;
  const raw = budgetFor(state.scope, ym);
  const catSum = Object.values(raw?.cats || {}).reduce((s, v) => s + v, 0);
  // no separate limit -> the sum of the category plans is the limit
  const b = raw && { ...raw, total: raw.total || catSum };
  const items = inScope(data().list).filter((x) => x.date.startsWith(ym) && !x.excluded && x.type === 'expense');
  const spent = items.reduce((s, x) => s + x.amountUSD, 0);
  const incGot = inScope(data().list).filter((x) => x.date.startsWith(ym) && !x.excluded && x.type === 'income').reduce((s, x) => s + x.amountUSD, 0);
  const right = `<button class="link" data-act="budget-edit">${b ? t('edit') : ''}</button>`;
  const head = header(t('budget'), right, monthNav('month', ym));
  if (!b || (!b.total && !b.income && !Object.keys(b.cats || {}).length)) {
    return `${head}<div class="content"><div class="empty">🎯<p><b>${t('noBudget')}</b></p><p class="t2">${t('noBudgetHint')}</p>
      <button class="primary" data-act="budget-edit">${t('setBudget')}</button></div>
      ${summaryCard(inScope(data().list).filter((x) => x.date.startsWith(ym)))}${goalsCard()}${tripsCard()}</div>`;
  }
  const isNow = ym === ymNow();
  const daysLeft = isNow ? daysInMonth(ym) - Number(today().slice(8)) + 1 : 0;
  let main = '';
  if (b.total) {
    const left = b.total - spent;
    const over = left < 0;
    main = `<div class="card pad budget-main">
      <div class="ring-wrap">${ring(spent / b.total, over)}<div class="ring-txt"><small>${over ? t('overBudget') : t('left')}</small><b class="${over ? 'expense' : ''}">${big(Math.abs(left))}</b></div></div>
      <div class="budget-info">
        <div><small>${t('spent')}</small><b>${money(spent)}</b></div>
        <div><small>${t('monthlyBudget')}</small><b>${money(b.total)}</b></div>
        ${isNow && !over ? `<p class="t2">${t('canSpendDay', { x: money(left / daysLeft) })}</p><p class="t2">${t('daysLeft', { n: daysLeft })}</p>` : ''}
      </div>
    </div>`;
  }
  const byCat = {};
  for (const x of items) byCat[x.category] = (byCat[x.category] || 0) + x.amountUSD;
  const catRows = Object.entries(b.cats || {})
    .filter(([, v]) => v > 0)
    .map(([k, lim]) => ({ k, lim, sp: byCat[k] || 0 }))
    .sort((a, b2) => b2.sp / b2.lim - a.sp / a.lim)
    .map(({ k, lim, sp }) => {
      const c = cat('expense', k);
      const pct = (sp / lim) * 100;
      return `<div class="cat-row" data-act="cat-month" data-key="${esc(k)}">${catIcon(c)}<div class="mid">
        <div class="t1"><span class="nm">${esc(catName(c))}</span><b class="${sp > lim ? 'expense' : ''}">${money(sp)} <small class="muted">/ ${money(lim)}</small></b></div>
        <div class="bar"><span class="${sp > lim ? 'over' : pct > 85 ? 'warn' : 'ok'}" style="width:${Math.min(100, Math.max(1, pct))}%"></span></div>
        <div class="t2">${sp > lim ? `${t('overBudget')} ${money(sp - lim)}` : `${t('left')} ${money(lim - sp)}`}</div></div></div>`;
    })
    .join('');
  let planCard = '';
  if (b.income) {
    const row = (label, got, plan, good) => {
      const pct = plan ? Math.min(100, (got / plan) * 100) : 0;
      return `<div class="pv-row"><div class="t1"><span>${label}</span><b>${money(got)} <small class="muted">/ ${money(plan)}</small></b></div>
        <div class="bar"><span class="${good ? 'ok' : got > plan ? 'over' : pct > 85 ? 'warn' : 'ok'}" style="width:${Math.max(1, pct)}%"></span></div></div>`;
    };
    const free = b.income - (b.savings || 0) - catSum;
    planCard = `<div class="card pad"><h2>${t('planVsActual')}</h2>
      ${row(t('incomeGot'), incGot, b.income, true)}
      ${b.total ? row(t('spent'), spent, b.total, false) : ''}
      ${b.savings ? row(t('savedAmt'), Math.max(0, incGot - spent), b.savings, true) : ''}
      ${catSum ? `<p class="t2">${free < 0 ? `<span class="expense">${t('planOverBy', { x: money(-free) })}</span>` : `${t('planFree')}: <b>${money(free)}</b>`}</p>` : ''}
    </div>`;
  }
  return `${head}<div class="content">${main}${planCard}
    ${catRows ? `<div class="card pad"><h2>${t('categoryBudgets')}</h2><div class="cat-list">${catRows}</div></div>` : ''}
    ${goalsCard()}${tripsCard()}
  </div>`;
}
on('budget-edit', () => openBudgetEditor(state.scope));
on('cat-month', (d) => {
  const items = inScope(data().list).filter((x) => x.date.startsWith(state.month) && x.type === 'expense' && x.category === d.key);
  const c = cat('expense', d.key);
  openPage(() => `${catGlyph(c)} ${esc(catName(c))} · ${monthLabel(state.month)}`, () => `${summaryCard(items)}${groupByDay(items)}`);
});

initExtras({ billRow, groupByDay, summaryCard });

// ---------- editor ----------
let ed = null;

// Picker groups: "Frequent" (most used in the last 4 months) first, then the fixed groups.
function pickerGroups(type, list) {
  const groups = groupCats(type, list);
  const since = addDays(today(), -120);
  const count = {};
  for (const x of S.all()) if (x.type === type && x.date >= since) count[x.category] = (count[x.category] || 0) + 1;
  const top = list.filter((c) => count[c.key]).sort((a, b) => count[b.key] - count[a.key]).slice(0, 10);
  if (top.length >= 3) groups.unshift({ id: 'top', icon: 'star', en: t('frequent'), items: top });
  return groups;
}

function openEditor(tx, preset) {
  const me = state.me;
  const base = tx
    ? { ...tx, amountExpr: String(tx.amount), receipts: [...(tx.receipts || [])] }
    : {
        id: null, type: 'expense', category: '', tag: '', currency: getPrefs().defaultCurrency || 'USD', amountExpr: '',
        date: nowStr(), note: '', user: state.scope !== 'all' ? state.scope : me, receipts: [], excluded: false, ...preset,
      };
  ed = { ...base, original: tx || null };
  if (!tx) ed.trip = tripFor(ed.date.slice(0, 10))?.id || '';
  let el = $('#sheet');
  if (!el) {
    el = document.createElement('div');
    el.className = 'sheet';
    el.id = 'sheet';
    document.body.appendChild(el);
  }
  document.body.classList.add('sheet-open');
  renderEditor();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
}

function closeEditor() {
  const el = $('#sheet');
  ed = null;
  if (!el) return;
  el.classList.remove('show');
  if (!document.querySelector('.sheet.page')) document.body.classList.remove('sheet-open');
  setTimeout(() => el.remove(), 260);
}

function evalExpr(s) {
  const parts = String(s).replace(/,/g, '').match(/[+-]?[^+-]+/g) || [];
  return Math.round(parts.reduce((sum, p) => sum + (parseFloat(p) || 0), 0) * 100) / 100;
}

function renderEditor() {
  const el = $('#sheet');
  if (!el || !ed) return;
  const list = cats(ed.type);
  if (ed.category && !list.some((c) => c.key === ed.category)) list.push(cat(ed.type, ed.category));
  const groups = pickerGroups(ed.type, list);
  const tr = (ed.trip && tripById(ed.trip)) || tripFor(ed.date.slice(0, 10));
  if (!groups.some((g) => g.id === ed.group)) {
    const own = ed.category && groups.find((g) => g.id !== 'top' && g.items.some((c) => c.key === ed.category));
    ed.group = (own || groups[0]).id;
  }
  const tags = ed.category ? tagsFor(ed.type, ed.category) : [];
  if (ed.tag && !tags.includes(ed.tag)) tags.unshift(ed.tag);
  const day = ed.date.slice(0, 10);
  const amount = evalExpr(ed.amountExpr);
  const curList = CURRENCIES.includes(ed.currency) ? CURRENCIES : [...CURRENCIES, ed.currency];
  const scroll = $('.ed-scroll', el)?.scrollTop || 0;
  const grpScroll = $('.grp-row', el)?.scrollLeft || 0;
  const p = S.MEMBERS[ed.user] || S.MEMBERS[state.me];
  const converted = ed.currency !== mainCur() && amount ? `≈ ${money(toUSD(amount, ed.currency))}` : '';
  const twin = amount > 0 && ed.category ? S.familyTwin({ ...ed, amount, amountUSD: toUSD(amount, ed.currency) }) : null;
  el.innerHTML = `
  <div class="sheet-panel editor">
    <div class="ed-top">
      <button class="icon-btn round" data-act="ed-close" aria-label="${t('cancel')}">${ICONS.close}</button>
      ${seg('ed-type', ed.type, [['expense', t('expense')], ['income', t('income')]], 'type-seg')}
      <button class="link strong" data-act="ed-save">${t('done')}</button>
    </div>
    <div class="ed-scroll">
      <div class="grp-row">
        ${groups.map((g) => `<button class="chip ${g.id === ed.group ? 'on' : ''}" data-act="ed-grp" data-v="${g.id}">${g.icon ? svgIcon(g.icon) : ''}${esc(catName(g))}</button>`).join('')}
        <button class="chip" data-act="ed-edit-cats">${ICONS.edit} ${t('editCats')}</button>
      </div>
      <div class="cat-grid">
        ${(groups.find((g) => g.id === ed.group)?.items || [])
          .map((c) => `<button class="cat ${ed.category === c.key ? 'on' : ''}" data-act="ed-cat" data-key="${esc(c.key)}">${catIcon(c)}<span class="name">${esc(catName(c))}</span></button>`)
          .join('')}
      </div>
      ${
        ed.receipts.length
          ? `<div class="thumbs">${ed.receipts.map((r, i) => `<div class="thumb" data-act="ed-view-img" data-i="${i}"><img data-receipt="${esc(r)}" alt=""><button data-act="ed-rm-img" data-i="${i}">×</button></div>`).join('')}</div>`
          : ''
      }
      ${
        ed.original
          ? `<div class="ed-more"><button class="secondary" data-act="ed-copy">${ICONS.copy} ${t('duplicate')}</button><button class="secondary danger-text" data-act="ed-delete">${ICONS.trash} ${t('delete')}</button></div>`
          : ''
      }
    </div>
    <div class="ed-bottom">
      ${
        ed.category
          ? `<div class="tag-row"><button class="chip add" data-act="ed-add-tag" aria-label="${t('tagName')}">＋</button>${tags.map((tg) => `<button class="chip ${ed.tag === tg ? 'on' : ''}" data-act="ed-tag" data-v="${esc(tg)}">${esc(tg)}</button>`).join('')}</div>`
          : ''
      }
      <div class="date-row">
        <button class="chip ${day === today() ? 'on' : ''}" data-act="ed-day" data-v="0">${t('today')}</button>
        <label class="chip picker ${day !== today() ? 'on' : ''}">${ICONS.cal}<span>${shortDate(day)}${day.slice(0, 4) !== today().slice(0, 4) ? ' ' + day.slice(0, 4) : ''}</span><input type="date" value="${day}" data-act="ed-date" aria-label="${t('date')}"></label>
        <label class="chip picker"><span>🕐 ${ed.date.slice(11)}</span><input type="time" value="${ed.date.slice(11)}" data-act="ed-time" aria-label="${t('time')}"></label>
        <button class="chip" data-act="ed-user"><span class="avatar xs" style="background:${p.bg}">${p.avatar}</span>${p.name}</button>
        ${!ed.original ? `<button class="chip rep ${ed.repeat ? 'on' : ''}" data-act="ed-repeat" aria-label="${t('monthly')}" title="${t('monthly')}">🔁</button>` : ''}
        ${ed.excluded ? `<button class="chip on" data-act="ed-excl">🚫 ${t('exclude')}</button>` : ''}
        ${tr ? `<button class="chip ${ed.trip === tr.id ? 'on' : ''}" data-act="ed-trip" data-v="${tr.id}">${esc(tr.emoji)} ${esc(tr.name)}</button>` : ''}
      </div>
      ${ed.repeat && !ed.original ? `<div class="rep-on">🔁 ${esc(t('recEvery', { d: Number(day.slice(8)) }))}</div>` : ''}
      ${twin ? `<div class="dup twin">⚠️ ${esc(t('famTwin', { what: twinText(twin) }))}</div>` : ''}
      <div class="amount-box">
        <div class="amount-row">
          <select class="cur" data-act="ed-cur" aria-label="${t('currency')}">${curList.map((c) => `<option value="${c}" ${c === ed.currency ? 'selected' : ''}>${SYM[c] || ''} ${c}</option>`).join('')}</select>
          <div class="amount ${ed.type}">${esc(ed.amountExpr || '0')}${converted ? `<small>${converted}</small>` : ''}</div>
        </div>
        <textarea class="note" rows="1" placeholder="${t('note')}" data-act="ed-note" maxlength="300" enterkeyhint="done">${esc(ed.note)}</textarea>
        ${(() => {
          const tr = translationOf(ed, ed.note);
          return tr ? `<div class="note-tr">🌐 ${esc(tr)}</div>` : '';
        })()}
      </div>
      <div class="keypad">
        ${['7', '8', '9', '⌫', '4', '5', '6', '+', '1', '2', '3', '-', '.', '0', '00', 'ok']
          .map((k) => `<button data-act="key" data-k="${k}" class="${k === 'ok' ? 'ok' : /[⌫+-]/.test(k) ? 'op' : ''}">${k === 'ok' ? t('done') : k}</button>`)
          .join('')}
      </div>
    </div>
  </div>`;
  $('.ed-scroll', el).scrollTop = scroll;
  const gr = $('.grp-row', el);
  if (gr) gr.scrollLeft = grpScroll;
  const nt = $('textarea.note', el);
  if (nt) growNote(nt);
  loadReceiptImages(el);
}

async function loadReceiptImages(root) {
  for (const img of root.querySelectorAll('img[data-receipt]')) {
    try {
      img.src = await S.receiptUrl(img.dataset.receipt);
    } catch {}
  }
}

function pressKey(k) {
  let s = ed.amountExpr;
  if (k === '⌫') s = s.slice(0, -1);
  else if (k === 'ok') return saveEditor();
  else if (k === '+' || k === '-') {
    if (!s) return;
    s = /[+-]$/.test(s) ? s.slice(0, -1) + k : s + k;
  } else {
    const lastNum = s.split(/[+-]/).pop();
    if (k === '.' && lastNum.includes('.')) return;
    if (/\.\d\d$/.test(lastNum)) return;
    if (s.length > 18) return;
    if (lastNum === '0' && k !== '.') s = s.slice(0, -1);
    s += k === '.' && !lastNum ? '0.' : k;
  }
  ed.amountExpr = s;
  navigator.vibrate?.(5);
  renderEditor();
}

// "WanTing · Для жены ₸20,000 · 12.14" — a short line naming another bill
const twinText = (x) => `${memberName(x.user)} · ${catName(cat(x.type, x.category))} ${orig(x.amount, x.currency)} · ${x.date.slice(5, 10).replace('-', '.')}`;

function saveEditor() {
  const amount = evalExpr(ed.amountExpr);
  if (!ed.category) return toast(t('pickCategory'));
  if (!(amount > 0)) return toast(t('enterAmount'));
  const o = ed.original;
  if (!o && ed.repeat) {
    // "every month": a recurring rule; its first bill (this one) is added by the rule itself
    const rule = cleanRule({
      id: uuid(), type: ed.type, category: ed.category, amount, currency: ed.currency, user: ed.user, freq: 'monthly',
      start: ed.date.slice(0, 10), time: ed.date.slice(11, 16), tag: ed.tag, note: ed.note,
    });
    S.saveSetting('recurring', [...(S.getSettings().recurring || []), rule]);
    state.month = ed.date.slice(0, 7);
    closeEditor();
    runRecurring().then(() => {
      const nx = nextDate(rule);
      toast('🔁 ' + t('recCreated', { date: nx ? shortDate(nx) : '—' }));
    });
    return;
  }
  let amountUSD = toUSD(amount, ed.currency);
  if (o && o.currency === ed.currency && o.amount === amount) amountUSD = o.amountUSD; // keep the historical rate
  S.save({
    id: ed.id || uuid(), type: ed.type, date: ed.date, category: ed.category, tag: ed.tag, currency: ed.currency,
    amount, amountUSD, user: ed.user, note: ed.note.trim(), excluded: ed.excluded, reimbursed: o?.reimbursed || false, receipts: ed.receipts, trip: ed.trip || '',
  });
  const st = S.getStatus();
  toast(st.cloud && (!st.online || st.netFail) ? '✓ ' + t('savedOffline') : '✓ ' + t('saved'));
  if (!o) state.month = ed.date.slice(0, 7);
  closeEditor();
}

async function addImages(files) {
  if (!ed.id) ed.id = uuid();
  for (const f of files) {
    try {
      const blob = await S.compressImage(f);
      const path = await S.uploadReceipt(blob, `${ed.id}/${Date.now()}.jpg`);
      ed.receipts.push(path);
      renderEditor();
    } catch (e) {
      toast('⚠️ ' + (e.message || e));
    }
  }
}

async function viewImage(path) {
  const v = document.createElement('div');
  v.className = 'viewer';
  v.innerHTML = `<img alt=""><button class="icon-btn round">${ICONS.close}</button>`;
  v.addEventListener('click', () => v.remove());
  document.body.appendChild(v);
  try {
    $('img', v).src = await S.receiptUrl(path);
  } catch (e) {
    toast('⚠️ ' + e.message);
  }
}

on('open', (d) => {
  const tx = S.get(d.id);
  if (tx) openEditor(tx);
});
on('ed-close', () => closeEditor());
on('ed-type', (d) => {
  if (ed.type === d.v) return;
  ed.type = d.v;
  ed.category = '';
  ed.group = '';
  ed.tag = '';
  renderEditor();
});
on('ed-cat', (d) => {
  if (ed.category !== d.key) ed.tag = '';
  ed.category = d.key;
  renderEditor();
});
on('ed-edit-cats', () => openCategories(ed.type));
on('ed-repeat', () => {
  ed.repeat = !ed.repeat;
  renderEditor();
});
on('ed-trip', (d) => {
  ed.trip = ed.trip === d.v ? '' : d.v;
  renderEditor();
});
on('ed-grp', (d) => {
  ed.group = d.v;
  renderEditor();
});
on('ed-tag', (d) => {
  ed.tag = ed.tag === d.v ? '' : d.v;
  renderEditor();
});
on('ed-add-tag', () => {
  const name = (prompt(t('tagName')) || '').trim().slice(0, 40);
  if (!name) return;
  const k = `${ed.type}|${ed.category}`;
  const tags = { ...(S.getSettings().tags || {}) };
  tags[k] = [name, ...(tags[k] || []).filter((x) => x !== name)];
  S.saveSetting('tags', tags);
  ed.tag = name;
  renderEditor();
});
on('ed-day', (d) => {
  ed.date = `${addDays(today(), Number(d.v))} ${ed.date.slice(11)}`;
  if (!ed.original) ed.trip = tripFor(ed.date.slice(0, 10))?.id || '';
  renderEditor();
});
onChangeAct('ed-date', (el) => {
  if (!el.value) return;
  ed.date = `${el.value} ${ed.date.slice(11)}`;
  if (!ed.original) ed.trip = tripFor(el.value)?.id || '';
  renderEditor();
});
onChangeAct('ed-time', (el) => {
  if (!el.value) return;
  ed.date = `${ed.date.slice(0, 10)} ${el.value.slice(0, 5)}`;
  renderEditor();
});
on('ed-user', () => {
  ed.user = partnerOf(ed.user);
  renderEditor();
});
on('ed-excl', () => {
  ed.excluded = !ed.excluded;
  renderEditor();
});
on('ed-rm-img', (d, el, e) => {
  e.stopPropagation();
  ed.receipts.splice(Number(d.i), 1);
  renderEditor();
});
on('ed-view-img', (d) => viewImage(ed.receipts[Number(d.i)]));
on('ed-save', () => saveEditor());
on('ed-copy', () => {
  const o = ed.original;
  closeEditor();
  setTimeout(() => openEditor(null, { type: o.type, category: o.category, tag: o.tag, currency: o.currency, amountExpr: String(o.amount), note: o.note, user: o.user }), 280);
});
on('ed-delete', () => {
  if (!confirm(t('deleteConfirm'))) return;
  S.remove(ed.original.id);
  toast(t('deleted'));
  closeEditor();
});
on('key', (d) => pressKey(d.k));
onChangeAct('ed-cur', (el) => ((ed.currency = el.value), renderEditor()));
onChangeAct('ed-img', (el) => addImages([...el.files]));
// The note field grows with the text (up to ~5 lines, then scrolls) so a long note stays readable.
const growNote = (el) => {
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
};
onInput('ed-note', (el) => {
  if (!ed) return;
  ed.note = el.value.replace(/\n/g, ' ');
  growNote(el);
});
// The AI chat opens over the editor; close the editor first so the chat is on top.
const openAIFromAnywhere = () => {
  if (ed) closeEditor();
  openAI();
};
on('ai', openAIFromAnywhere);

// ---------- event wiring ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'checkbox')) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset, el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  const fn = changes[el.dataset?.act];
  if (fn) fn(el, e);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  const fn = inputs[el.dataset?.act];
  if (fn) fn(el, e);
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'login-form') onLogin(e.target);
  else actions['submit:' + e.target.id]?.(e.target);
});
// Note field: "Done" on the iPhone keyboard just closes the keyboard.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset?.act === 'ed-note') {
    e.preventDefault(); // no line breaks in a note
    e.target.blur();
  }
});

boot();
