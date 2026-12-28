// AI chat. Photos/screenshots, questions in any language, new bills, edits and deletions.
// Safety: the AI itself never writes. Its proposals are shown as cards (new bills, or
// "before → after" changes, or deletions); only items the user ticks and confirms are applied.
// Deletion is the app's soft delete (restorable), and every applied AI action is logged with
// the previous version of each bill so it can be undone. Questions are answered by read-only
// tools that run here, on the phone's own copy of the data.
import * as S from './store.js';
import { t, getLang, catName, allCatNames, monthLabel, shortDate } from './i18n.js';
import { CURRENCIES, toUSD, getRates } from './rates.js';
import {
  state, data, cats, cat, catIcon, esc, money, uuid, nowStr, toast, on, onChangeAct, onInput,
  openPage, refreshPages, closePage, topPage, mainCur, ICONS, orig,
} from './util.js';
import { fileToText, isSheet, isWord, isText } from './docread.js';
import { cleanRule, nextDate, amountFor, runRecurring } from './recurring.js';

let chat = null; // { msgs: [{role, content}], view: [...], busy, images }

const blobToDataURL = (blob) =>
  new Promise((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(blob);
  });

// ---------- read-only tools, run locally ----------
const r2 = (n) => Math.round(n * 100) / 100;
function filterBills(i) {
  const q = String(i.text || '').toLowerCase();
  return data().list.filter((x) => {
    const d = x.date.slice(0, 10);
    if (i.from && d < i.from) return false;
    if (i.to && d > i.to) return false;
    if (i.type && i.type !== 'all' && x.type !== i.type) return false;
    if (i.member && i.member !== 'all' && x.user !== i.member) return false;
    if (i.category && x.category !== i.category) return false;
    if (i.trip && x.trip !== i.trip) return false;
    if (q && !`${x.note} ${x.tag} ${allCatNames(cat(x.type, x.category))}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
const billOut = (x) => ({
  id: x.id, date: x.date, type: x.type, category: x.category, tag: x.tag, note: x.note, member: x.user,
  amount: x.amount, currency: x.currency, usd: x.amountUSD, ...(x.excluded ? { not_counted: true } : {}),
  ...(x.trip ? { trip: tripName(x.trip) } : {}),
});
const tripsList = () => S.getSettings().trips || [];
const tripName = (id) => tripsList().find((tr) => tr.id === id)?.name || '';

const TOOLS = {
  search_bills(i) {
    const list = filterBills(i);
    const limit = Math.max(1, Math.min(100, Number(i.limit) || 30));
    let exp = 0, inc = 0;
    for (const x of list) if (!x.excluded) x.type === 'expense' ? (exp += x.amountUSD) : (inc += x.amountUSD);
    return { count: list.length, total_expense_usd: r2(exp), total_income_usd: r2(inc), bills: list.slice(0, limit).map(billOut), more: Math.max(0, list.length - limit) };
  },
  summarize(i) {
    const list = filterBills({ ...i, text: '' }).filter((x) => !x.excluded && x.type === i.type);
    const key = { category: (x) => x.category, month: (x) => x.date.slice(0, 7), member: (x) => x.user, tag: (x) => x.tag || '(none)', day: (x) => x.date.slice(0, 10), trip: (x) => (x.trip && tripName(x.trip)) || '(no trip)' }[i.group_by] || ((x) => x.category);
    const g = {};
    for (const x of list) {
      const k = key(x);
      (g[k] ||= { key: k, usd: 0, count: 0 }).usd += x.amountUSD;
      g[k].count++;
    }
    const groups = Object.values(g).map((v) => ({ ...v, usd: r2(v.usd) }));
    groups.sort((a, b) => (i.group_by === 'month' || i.group_by === 'day' ? a.key.localeCompare(b.key) : b.usd - a.usd));
    return { total_usd: r2(list.reduce((s, x) => s + x.amountUSD, 0)), count: list.length, groups: groups.slice(0, 120) };
  },
  // Budget plans, savings goals and trips, with what is spent against them. Read-only.
  get_plans(i) {
    const ym = /^\d{4}-\d{2}$/.test(i.month || '') ? i.month : nowStr().slice(0, 7);
    const all = S.getSettings().budgets || {};
    const scopes = ['all', ...Object.keys(S.MEMBERS)];
    const day = Number(nowStr().slice(8, 10));
    const [y, m] = ym.split('-').map(Number);
    const days = new Date(y, m, 0).getDate();
    const isNow = ym === nowStr().slice(0, 7);
    const budgets = scopes
      .map((sc) => {
        const raw = all[`${sc}@${ym}`] || all[sc];
        if (!raw) return null;
        const mine = data().list.filter((x) => x.date.startsWith(ym) && !x.excluded && (sc === 'all' || x.user === sc));
        const exp = mine.filter((x) => x.type === 'expense');
        const spent = exp.reduce((s, x) => s + x.amountUSD, 0);
        const income = mine.filter((x) => x.type === 'income').reduce((s, x) => s + x.amountUSD, 0);
        const limit = raw.total || Object.values(raw.cats || {}).reduce((s, v) => s + v, 0);
        const by = {};
        for (const x of exp) by[x.category] = (by[x.category] || 0) + x.amountUSD;
        return {
          for: sc === 'all' ? 'family (both)' : sc,
          monthly_limit_usd: r2(limit), spent_usd: r2(spent), left_usd: r2(limit - spent),
          used_percent: limit ? Math.round((spent / limit) * 100) : null,
          ...(isNow ? { days_left_in_month: days - day + 1, left_per_day_usd: limit ? r2(Math.max(0, limit - spent) / (days - day + 1)) : null } : {}),
          planned_income_usd: raw.income || 0, income_so_far_usd: r2(income), planned_savings_usd: raw.savings || 0,
          category_limits: Object.entries(raw.cats || {}).map(([k, lim]) => ({
            category: k, limit_usd: r2(lim), spent_usd: r2(by[k] || 0), left_usd: r2(lim - (by[k] || 0)), used_percent: lim ? Math.round(((by[k] || 0) / lim) * 100) : null,
          })),
        };
      })
      .filter(Boolean);
    const goals = (S.getSettings().goals || []).map((g) => ({
      name: g.name, target_usd: r2(g.target), saved_usd: r2(g.saved), left_usd: r2(Math.max(0, g.target - g.saved)),
      done_percent: g.target ? Math.round((g.saved / g.target) * 100) : 0,
    }));
    const trips = tripsList()
      .map((tr) => {
        const exp = data().list.filter((x) => x.trip === tr.id && x.type === 'expense' && !x.excluded);
        const by = {};
        for (const x of exp) by[x.category] = (by[x.category] || 0) + x.amountUSD;
        return {
          id: tr.id, name: tr.name, from: tr.from, to: tr.to, spent_usd: r2(exp.reduce((s, x) => s + x.amountUSD, 0)), bills: exp.length,
          by_category: Object.entries(by).sort((a, b) => b[1] - a[1]).map(([category, usd]) => ({ category, usd: r2(usd) })),
        };
      })
      .sort((a, b) => b.from.localeCompare(a.from));
    const recurring = (S.getSettings().recurring || []).map((r) => {
      const nx = nextDate(r);
      return {
        id: r.id, name: r.note || r.category, type: r.type, category: r.category, usual_amount: r.amount, currency: r.currency, member: r.user,
        freq: r.freq, start: r.start, end: r.end || null, paused: !!r.paused, next_date: r.paused ? null : nx || null,
        next_amount: nx ? amountFor(r, nx) : null, planned_month_amounts: r.amounts || {},
      };
    });
    return { month: ym, budgets, no_budget_set: !budgets.length, goals, trips, recurring };
  },
};

// The recorded bill a draft looks like (same amount within a day), or undefined.
function markDup(dr) {
  const found = isDuplicate(dr);
  if (!found) {
    // the same money recorded by the other person ("to baby wife" and her own purchase): warn, keep ticked
    const twin = S.familyTwin({ ...dr, amountUSD: toUSD(dr.amount, dr.currency) });
    dr.dup = !!twin;
    dr.dupWeak = false;
    dr.dupFam = !!twin;
    dr.dupOf = twin ? `${S.MEMBERS[twin.user]?.name || ''} · ${catName(cat(twin.type, twin.category))} ${orig(twin.amount, twin.currency)} · ${twin.date.slice(5, 10).replace('-', '.')}` : '';
    return twin ? { bill: twin, strong: false, family: true } : null;
  }
  dr.dupFam = false;
  dr.dup = !!found;
  dr.dupWeak = !!found && !found.strong;
  dr.dupOf = found ? `${catName(cat(found.bill.type, found.bill.category))} ${orig(found.bill.amount, found.bill.currency)} · ${found.bill.date.slice(5, 10).replace('-', '.')}${found.bill.tag ? ' · ' + found.bill.tag : ''}` : '';
  return found;
}
// A bill with the same amount within a day. "strong" when the category or the shop matches too:
// then the card starts unticked; otherwise it stays ticked and only shows the warning.
function isDuplicate(dr) {
  const day = Date.parse(dr.date.slice(0, 10));
  const usd = toUSD(dr.amount, dr.currency);
  const same = data().list.filter(
    (x) =>
      x.type === dr.type &&
      (Math.abs(x.amountUSD - usd) < 0.02 || (x.currency === dr.currency && Math.abs(x.amount - dr.amount) < 0.005)) &&
      Math.abs(Date.parse(x.date.slice(0, 10)) - day) <= 864e5,
  );
  const word = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const tg = word(dr.tag);
  const strong = same.find((x) => x.category === dr.category || (tg && word(x.tag) && (word(x.tag).includes(tg) || tg.includes(word(x.tag)))));
  return strong ? { bill: strong, strong: true } : same[0] ? { bill: same[0], strong: false } : null;
}

// "1,234.56", "1 234,56", "12 500 ₸", "7,50" → a number
function readAmount(v) {
  if (typeof v === 'number') return v;
  let s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes('.') && s.includes(',')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = /,\d{1,2}$/.test(s) ? s.replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, '') : s.replace(/,/g, '');
  return Number(s);
}
// "2026-12-14", "2026-12-14 9:30", "2026-12-14T09:30:00", "2026/12/14" → "2026-12-14 09:30" (otherwise today)
function readDate(v) {
  const m = String(v || '').match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!m) return nowStr();
  const p = (x) => String(x).padStart(2, '0');
  return `${m[1]}-${p(m[2])}-${p(m[3])} ${m[4] ? p(m[4]) : '00'}:${m[5] || '00'}`;
}

function toDrafts(entries) {
  const okCur = (c) => (CURRENCIES.includes(c) ? c : 'USD');
  return (Array.isArray(entries) ? entries : [])
    .map((e) => (e ? { ...e, amount: readAmount(e.amount) } : e))
    .filter((e) => e && Number.isFinite(e.amount) && Math.abs(e.amount) > 0 && Math.abs(e.amount) < 1e9)
    .map((e) => ({ ...e, amount: Math.abs(e.amount) }))
    .slice(0, 200)
    .map((e) => {
      const type = e.type === 'income' ? 'income' : 'expense';
      const valid = cats(type, { all: true }).some((c) => c.key === e.category);
      const date = readDate(e.date);
      const dr = {
        type, date, category: valid ? e.category : cats(type)[0].key,
        tag: String(e.tag || '').slice(0, 60), note: String(e.note || '').slice(0, 200),
        currency: okCur(e.currency), amount: Math.round(e.amount * 100) / 100,
        user: S.MEMBERS[e.member] ? e.member : state.me, on: true, saved: false,
      };
      if (markDup(dr)?.strong) dr.on = false; // likely duplicates start unticked
      return dr;
    });
}

// propose_recurring → cards for new / changed / paused / deleted recurring bills (saved only on Save)
function toRecs(input) {
  const rules = S.getSettings().recurring || [];
  const out = [];
  for (const it of Array.isArray(input?.items) ? input.items.slice(0, 30) : []) {
    const action = ['add', 'update', 'pause', 'resume', 'delete'].includes(it?.action) ? it.action : null;
    if (!action) continue;
    const before = action === 'add' ? null : rules.find((r) => r.id === it.id);
    if (action !== 'add' && !before) continue;
    const f = {};
    for (const k of ['type', 'category', 'amount', 'currency', 'freq', 'start', 'end', 'note', 'tag']) if (it[k] !== undefined) f[k] = it[k];
    if (it.member && S.MEMBERS[it.member]) f.user = it.member;
    if (Array.isArray(it.amounts)) f.amounts = { ...(before?.amounts || {}), ...Object.fromEntries(it.amounts.map((a) => [String(a.month).slice(0, 7), a.amount])) };
    let after;
    if (action === 'add') {
      after = cleanRule({ user: state.me, ...f, id: uuid() });
      if (!cats(after.type, { all: true }).some((c) => c.key === after.category)) after.category = cats(after.type)[0].key;
      if (!S.MEMBERS[after.user]) after.user = state.me;
      if (!(after.amount > 0) && !Object.values(after.amounts).some((v) => v > 0)) continue;
    } else if (action === 'update') after = cleanRule(f, before);
    else after = { ...before, paused: action === 'pause' ? true : action === 'resume' ? false : before.paused };
    out.push({ action, before, after, on: true, done: false });
  }
  return out;
}
function recCard(rc, vi, i) {
  const r = rc.after;
  const c = cat(r.type, r.category);
  const k = `${vi}:${i}`;
  const freq = { monthly: t('monthly'), weekly: t('weekly'), yearly: t('yearly') }[r.freq];
  const nx = nextDate(r);
  const label = { add: t('recNew'), update: t('recChange'), pause: t('pause'), resume: t('resume'), delete: t('delete') }[rc.action];
  const planned = Object.entries(r.amounts || {}).filter(([ym]) => ym >= nowStr().slice(0, 7)).sort().slice(0, 8);
  const was = rc.before && rc.action === 'update' && (rc.before.amount !== r.amount || rc.before.currency !== r.currency)
    ? `<div><span>${t('amount')}</span> <s>${orig(rc.before.amount, rc.before.currency)}</s> → <b>${orig(r.amount, r.currency)}</b></div>` : '';
  const sd = (d) => shortDate(d) + (d.slice(0, 4) !== nowStr().slice(0, 4) ? ' ' + d.slice(0, 4) : '');
  return `<div class="draft change rec ${rc.action === 'delete' ? 'delete' : ''} ${rc.on ? '' : 'off'} ${rc.done ? 'saved' : ''}">
    ${rc.done ? '<span class="check">✓</span>' : `<input type="checkbox" ${rc.on ? 'checked' : ''} data-act="air-toggle" data-k="${k}">`}
    ${catIcon(c)}
    <div class="mid">
      <div class="t1"><span class="nm wrap">🔁 ${esc(r.note || catName(c))}</span><b class="ch-amt">${r.amount > 0 ? (r.type === 'expense' ? '-' : '+') + orig(r.amount, r.currency) : ''}</b></div>
      <div class="t2">${label} · ${freq} · ${esc(catName(c))} · ${S.MEMBERS[r.user]?.avatar || ''}</div>
      <div class="t2">${r.paused || rc.action === 'delete' ? '' : nx ? `${t('nextOn')} ${sd(nx)}` : t('recEnded')}${r.end ? ' · ' + t('recUntil', { date: sd(r.end) }) : ''}</div>
      ${planned.length || was ? `<div class="diffs">${was}${planned.map(([ym, v]) => `<div><span>${esc(monthLabel(ym))}</span> <b>${v > 0 ? orig(v, r.currency) : t('recSkip')}</b></div>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

// ---------- AI action log (undo) ----------
const LOG_KEY = (S.CLOUD ? 'fl_' : 'fl_local_') + 'ai_log';
const readLog = () => {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY)) || [];
  } catch {
    return [];
  }
};
const writeLog = (log) => localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 100)));
// items: [{ before: bill|null, after: bill }]
function logAction(summary, items) {
  const entry = { id: uuid(), at: new Date().toISOString(), summary, items, undone: false };
  writeLog([entry, ...readLog()]);
  return entry.id;
}
export function undoAction(id) {
  const log = readLog();
  const e = log.find((x) => x.id === id);
  if (!e || e.undone) return;
  for (const it of e.items) {
    if (it.before) S.save({ ...it.before });
    else S.remove(it.after.id);
  }
  e.undone = true;
  writeLog(log);
  toast('↩️ ' + t('undone'));
}

const FIELD_LABEL = () => ({ type: t('type'), date: t('date'), category: t('category'), tag: t('tagCol'), currency: t('currency'), amount: t('amount'), user: t('member'), note: t('note'), excluded: t('exclude') });
function toChanges(input) {
  const out = [];
  for (const e of (Array.isArray(input?.edits) ? input.edits : []).slice(0, 200)) {
    const before = S.get(String(e?.id || ''));
    if (!before || before.deleted || !e.changes || typeof e.changes !== 'object') continue;
    const c = e.changes;
    const after = { ...before };
    if (c.type === 'expense' || c.type === 'income') after.type = c.type;
    if (typeof c.date === 'string' && /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/.test(c.date)) after.date = c.date.length === 10 ? `${c.date} ${before.date.slice(11)}` : c.date;
    if (typeof c.category === 'string' && cats(after.type, { all: true }).some((k) => k.key === c.category)) after.category = c.category;
    if (typeof c.tag === 'string') after.tag = c.tag.slice(0, 60);
    if (typeof c.note === 'string') after.note = c.note.slice(0, 300);
    if (CURRENCIES.includes(c.currency)) after.currency = c.currency;
    if (typeof c.amount === 'number' && c.amount > 0 && c.amount < 1e9) after.amount = Math.round(c.amount * 100) / 100;
    if (S.MEMBERS[c.member]) after.user = c.member;
    if (typeof c.not_counted === 'boolean') after.excluded = c.not_counted;
    if (after.amount !== before.amount || after.currency !== before.currency) after.amountUSD = toUSD(after.amount, after.currency);
    const fields = Object.keys(FIELD_LABEL()).filter((f) => after[f] !== before[f]);
    if (fields.length) out.push({ kind: 'edit', id: before.id, before, after, fields, reason: String(e.reason || '').slice(0, 200), on: true });
  }
  for (const d of (Array.isArray(input?.deletes) ? input.deletes : []).slice(0, 200)) {
    const before = S.get(String(d?.id || ''));
    if (!before || before.deleted || out.some((x) => x.id === before.id)) continue;
    out.push({ kind: 'delete', id: before.id, before, after: { ...before, deleted: true }, reason: String(d.reason || '').slice(0, 200), on: true });
  }
  return out;
}

// ---------- conversation ----------
async function send() {
  if (chat.busy) return;
  if (chat.adding) {
    chat.sendWhenReady = true; // the button shows "preparing…" and the message goes when all are ready
    refreshPages();
    await chat.adding.catch(() => {});
    if (!chat.sendWhenReady) return;
    chat.sendWhenReady = false;
  }
  const text = chat.text.trim();
  if (!text && !chat.images.length) return;
  const content = [
    ...chat.images.flatMap((im) =>
      im.pdf
        ? [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: im.pdf } }]
        : im.text
          ? [{ type: 'document', source: { type: 'text', media_type: 'text/plain', data: im.text }, title: im.name }]
          : [
              ...(im.parts.length > 1 ? [{ type: 'text', text: `(the next ${im.parts.length} pictures are ONE long screenshot cut into overlapping pieces)` }] : []),
              ...im.parts.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })),
            ],
    ),
    ...(text ? [{ type: 'text', text }] : [{ type: 'text', text: '(see the attached screenshots / files)' }]),
    { type: 'text', text: `(sent ${nowStr()})` }, // the current time, without changing the start of the conversation
  ];
  chat.view = chat.view.filter((m) => !m.retry); // a new message replaces the "try again" offer
  chat.view.push({ who: 'me', text, images: chat.images.filter((im) => im.preview).map((im) => im.preview), files: chat.images.filter((im) => !im.preview).map((im) => im.name) });
  // Every new photo / file starts a clean conversation for the AI (the cards on screen stay):
  // old pictures are not sent again, and the AI never mixes answers of its two models.
  if (chat.recover || chat.images.length) {
    // keep only a question still waiting for its answer
    const lastQ = chat.msgs[chat.msgs.length - 1];
    chat.msgs = lastQ?.role === 'user' && !lastQ.content.some((b) => b.type === 'tool_result') ? [lastQ] : [];
    chat.recover = false;
  }
  if (!chat.msgs.length) chat.ctx = makeCtx();
  // If the last message got no answer (no internet), this one joins it, so nothing is lost.
  const last = chat.msgs[chat.msgs.length - 1];
  if (last?.role === 'user') last.content.push(...content);
  else chat.msgs.push({ role: 'user', content });
  chat.text = '';
  chat.images = [];
  run();
}

// Asks the AI with the conversation as it is. On a connection problem the conversation is kept,
// and "Try again" simply runs this again.
async function run() {
  if (chat.busy) return;
  const gen = (chat.gen = (chat.gen || 0) + 1);
  chat.busy = true;
  chat.started = Date.now();
  refreshPages();
  scrollDown();
  const tick = setInterval(() => {
    const el = document.querySelector('.bubble.typing .secs');
    if (el) el.textContent = `${Math.round((Date.now() - chat.started) / 1000)} ${t('sec')}`;
  }, 1000);
  const shown = new Set(); // purchases already shown as cards in this answer
  const keyOf = (d) => [d.type, d.date.slice(0, 10), d.amount, d.currency, d.tag.toLowerCase()].join('|');
  try {
    for (let round = 0; round < 6; round++) {
      repairChat();
      // The settings part of the request stays exactly the same for the whole conversation:
      // the AI service refuses a conversation whose beginning changed ("Invalid signature").
      const res = await S.askAI({ messages: chat.msgs, ...(chat.ctx || (chat.ctx = makeCtx())) });
      if (gen !== chat.gen) return; // cancelled meanwhile
      if (res.error && !res.content?.length) throw new Error(res.error);
      const blocks = res.content || [];
      // An empty reply would make every later request fail, so it is kept as a short text.
      chat.msgs.push({ role: 'assistant', content: blocks.length ? blocks : [{ type: 'text', text: '…' }] });
      const said = blocks.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
      const results = [];
      let drafts = null;
      let changes = null;
      let recs = null;
      for (const b of blocks) {
        if (b.type !== 'tool_use') continue;
        let out;
        try {
          if (b.name === 'suggest_bills') {
            // the AI may call it once per purchase: all of them go into one list of cards
            const fresh = toDrafts(b.input?.entries);
            const add = fresh.filter((d) => !shown.has(keyOf(d)));
            add.forEach((d) => shown.add(keyOf(d)));
            const repeated = fresh.length - add.length;
            drafts = [...(drafts || []), ...add];
            out = `Shown ${add.length} draft bill(s) to the user. Nothing is saved until they tick them and tap Add.` +
              (add.some((d) => d.dup && !d.on) ? ` Likely already recorded, left unticked: ${add.filter((d) => d.dup && !d.on).length}.` : '') +
              (add.some((d) => d.dupFam) ? ` Maybe the same money as a 'to baby wife/husband' bill or the other person's bill (still ticked, with a warning): ${add.filter((d) => d.dupFam).length}.` : '') +
              (add.some((d) => d.dupWeak) ? ` Same amount as another bill that day but a different shop, still ticked with a warning: ${add.filter((d) => d.dupWeak).length}.` : '') +
              (repeated ? ` ${repeated} of them were already shown, not shown again: do not send the same purchases twice.` : '');
          } else if (b.name === 'propose_changes') {
            const add = toChanges(b.input).filter((c) => !(changes || []).some((x) => x.id === c.id));
            changes = [...(changes || []), ...add];
            out = `Shown ${add.length} proposed change(s) to the user for confirmation (${add.filter((c) => c.kind === 'edit').length} edits, ${add.filter((c) => c.kind === 'delete').length} deletions). Nothing is changed until they confirm; they can undo later.` +
              (add.length ? '' : ' None of the ids matched an existing bill.');
          } else if (b.name === 'propose_recurring') {
            const add = toRecs(b.input);
            recs = [...(recs || []), ...add];
            out = `Shown ${add.length} recurring bill proposal(s) to the user. Nothing changes until they tap Save; afterwards they can edit them in Me → Recurring bills.` +
              (add.length ? '' : ' None was valid (an unknown id, or no amount).');
          } else if (TOOLS[b.name]) out = JSON.stringify(TOOLS[b.name](b.input || {}));
          else out = 'Unknown tool';
        } catch (e) {
          out = 'Error: ' + e.message;
        }
        results.push({ type: 'tool_result', tool_use_id: b.id, content: out });
      }
      if (said || drafts || changes || recs) chat.view.push({ who: 'ai', text: said, drafts, changes, recs });
      refreshPages();
      scrollDown();
      // Every tool call needs its answer in the conversation, even when the reply was cut short,
      // or the next question fails.
      if (!results.length) break;
      chat.msgs.push({ role: 'user', content: results });
      if (res.stop_reason !== 'tool_use' && res.stop_reason !== 'max_tokens') {
        chat.msgs.push({ role: 'assistant', content: [{ type: 'text', text: '…' }] });
        break;
      }
    }
  } catch (e) {
    if (gen !== chat.gen) return;
    const net = e.code === 'offline' || e.code === 'timeout';
    if (!net && e.message) chat.recover = true; // "Try again" then sends only the last question
    const text = e.code === 'offline' ? t('aiOffline') : e.code === 'timeout' ? t('aiTimeout') : e.code === 'busy' ? t('aiBusy') : e.code === 'long' ? t('aiLong')
      : e.message ? `⚠️ ${t('aiFailed')} (${String(e.message).slice(0, 90)})` : '';
    // The conversation is kept as it is (the question stays): "Try again" resends it.
    if (text) chat.view.push({ who: 'ai', text, error: true, retry: true, net });
  } finally {
    clearInterval(tick);
    if (gen === chat.gen) {
      chat.busy = false;
      refreshPages();
      scrollDown();
    }
  }
}

// Keeps the conversation in the shape the AI service accepts, whatever happened before
// (an old version, a cancelled or cut-off answer): no empty messages, user and AI take turns,
// and every tool call the AI made is followed by its answer.
function repairChat() {
  const out = [];
  for (const m of chat.msgs) {
    const content = Array.isArray(m.content) ? m.content.filter(Boolean) : [{ type: 'text', text: String(m.content || '') }];
    if (!content.length) continue;
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) prev.content.push(...content);
    else out.push({ role: m.role, content: [...content] });
  }
  for (let i = 0; i < out.length; i++) {
    if (out[i].role !== 'assistant') continue;
    const ids = out[i].content.filter((b) => b.type === 'tool_use').map((b) => b.id);
    if (!ids.length) continue;
    let next = out[i + 1];
    if (!next) out.push((next = { role: 'user', content: [] }));
    const have = new Set(next.content.filter((b) => b.type === 'tool_result').map((b) => b.tool_use_id));
    const missing = ids.filter((id) => !have.has(id)).map((id) => ({ type: 'tool_result', tool_use_id: id, content: 'Done.' }));
    // tool answers go first in the message, before any new text or pictures
    const results = next.content.filter((b) => b.type === 'tool_result' && ids.includes(b.tool_use_id));
    next.content = [...results, ...missing, ...next.content.filter((b) => !(b.type === 'tool_result' && ids.includes(b.tool_use_id)))];
  }
  // a tool answer whose call is not right before it is dropped
  for (let i = 0; i < out.length; i++) {
    if (out[i].role !== 'user') continue;
    const prevIds = new Set((out[i - 1]?.content || []).filter((b) => b.type === 'tool_use').map((b) => b.id));
    out[i].content = out[i].content.filter((b) => b.type !== 'tool_result' || prevIds.has(b.tool_use_id));
    if (!out[i].content.length) out[i].content = [{ type: 'text', text: '…' }];
  }
  // The service reads the last 60 messages: a long chat is cut at a question of the user's,
  // never between a tool call and its answer.
  while (out.length > 56) {
    out.shift();
    while (out.length && (out[0].role !== 'user' || out[0].content.some((b) => b.type === 'tool_result'))) out.shift();
  }
  if (out[0]?.role === 'assistant') out.unshift({ role: 'user', content: [{ type: 'text', text: '…' }] });
  chat.msgs = out;
}

// Fixed once per conversation (see run): today's date, who is using the app, categories, tags, rates.
function makeCtx() {
  const r = getRates();
  return {
    today: nowStr().slice(0, 10),
    me: state.me,
    lang: getLang(),
    mainCurrency: mainCur(),
    categories: { expense: cats('expense').map((c) => c.key), income: cats('income').map((c) => c.key) },
    tags: tagHints(),
    rates: Object.fromEntries(CURRENCIES.filter((c) => c !== 'USD').map((c) => [c, Math.round(r[c] * 1e4) / 1e4])),
  };
}

function tagHints() {
  const tags = {};
  for (const [k, freq] of Object.entries(data().tagFreq)) {
    tags[k] = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tg]) => tg);
  }
  return tags;
}

const scrollDown = () => requestAnimationFrame(() => {
  const el = topPage()?.el.querySelector('.ed-scroll');
  if (el) el.scrollTop = el.scrollHeight;
});

// A long phone screenshot (a bank app's list) shrunk to one image makes the text too small to read,
// so tall images are cut into overlapping pieces that keep the text sharp. PDFs are sent as they are.
const MAX_PARTS = 44; // about 10–15 phone screenshots, or a few long ones
const MAX_PDF = 8e6;
// Pictures are decoded with an <img> (the most reliable way on iPhone, it also turns rotated photos
// upright); every piece is drawn with the plain "draw the whole picture, shifted" call and checked:
// on some iPhones a picture drawn the other way came out empty (the AI saw an all-white image).
function loadImgEl(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
    im.onerror = () => rej(new Error('image'));
    im.src = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
}
const dims = (src) => [src.naturalWidth || src.width, src.naturalHeight || src.height];
// true when a drawn canvas is one flat colour (an empty picture)
function isBlank(c) {
  const t = document.createElement('canvas');
  t.width = t.height = 128;
  const g = t.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, 128, 128);
  const d = g.getImageData(0, 0, 128, 128).data;
  let lo = 255, hi = 0;
  for (let i = 0; i < d.length; i += 4) {
    const v = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  t.width = t.height = 0;
  return hi - lo < 10;
}
function drawPiece(src, w, h, top, ph) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = ph;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; // never a black (empty) area in a piece
  g.fillRect(0, 0, w, ph);
  g.drawImage(src, 0, -top, w, h); // the whole picture, shifted up: the canvas keeps only this piece
  return c;
}
export async function sliceImage(file, opts = {}) {
  const sources = [];
  try {
    if (!opts.noImg) sources.push(await loadImgEl(file));
  } catch {}
  try {
    if (!opts.noBitmap) sources.push(await createImageBitmap(file));
  } catch {}
  if (!sources.length) throw new Error('image');
  const [iw, ih] = dims(sources[0]);
  const w = Math.min(iw, 1200);
  const k = w / iw;
  const h = Math.round(ih * k);
  const piece = Math.min(Math.round(w * 1.4), 1600);
  const overlap = 90;
  const tops = [];
  if (h <= Math.min(w * 1.9, 1900)) tops.push(0);
  else for (let y = 0; y < h - overlap; y += piece - overlap) tops.push(Math.min(y, Math.max(0, h - piece)));
  const parts = [];
  let blank = 0;
  for (const top of [...new Set(tops)]) {
    const ph = tops.length === 1 ? h : Math.min(piece, h - top);
    let c = null;
    for (const src of sources) {
      c = drawPiece(src, w, h, top, ph);
      if (!isBlank(c)) break;
      c.width = c.height = 0;
      c = null;
    }
    if (!c) {
      blank++; // an empty strip (or a picture that would not draw): not sent
      continue;
    }
    parts.push(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
    c.width = c.height = 0; // free the memory at once (iPhones limit it)
  }
  if (!parts.length) throw Object.assign(new Error('blank'), { blank: true });
  const prev = document.createElement('canvas');
  prev.width = 160;
  prev.height = Math.round((ih / iw) * 160);
  prev.getContext('2d').drawImage(sources[0], 0, 0, prev.width, prev.height);
  const preview = prev.toDataURL('image/jpeg', 0.7);
  prev.width = prev.height = 0;
  for (const src of sources) src.close?.();
  return { parts, preview, blank };
}
const MAX_BYTES = 22e6; // the AI service takes up to 32 MB per request
// Sending waits until every picked picture is ready, so none of them slips into the next message.
// Each picked file shows a grey "Preparing…" tile at once, which turns into its thumbnail when ready.
let waitSeq = 0;
function addImages(files) {
  const c = chat;
  c.waiting ||= [];
  files = files.slice(0, Math.max(0, 15 - c.images.length - c.waiting.length));
  if (!files.length) return Promise.resolve();
  const tiles = files.map((f) => ({ id: ++waitSeq, name: f.name || '', img: !isDoc(f) }));
  c.waiting.push(...tiles);
  const job = (c.adding || Promise.resolve()).then(() => readFiles(c, files, tiles));
  c.adding = job;
  job.finally(() => {
    if (c.adding === job) c.adding = null;
    refreshPages();
  });
  refreshPages();
  return job;
}
const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
const isDoc = (f) => isPdf(f) || isSheet(f) || isWord(f) || isText(f);
async function readFiles(c, files, tiles) {
  for (let i = 0; i < files.length; i++) {
    const tile = tiles[i];
    if (!c.waiting.includes(tile)) continue; // removed with × before its turn
    try {
      const item = await readOne(c, files[i]);
      if (c.waiting.includes(tile)) c.images.push(item); // not removed while it was being prepared
    } catch (e) {
      if (c.waiting.includes(tile)) toast('⚠️ ' + (e.message || e));
    } finally {
      c.waiting = c.waiting.filter((w) => w !== tile);
      refreshPages(); // tiles turn into thumbnails one by one
    }
  }
}
async function readOne(c, f) {
  const docs = () => c.images.filter((im) => !im.parts).length;
  const bytes = () => c.images.reduce((n, im) => n + (im.parts || []).reduce((a, p) => a + p.length, 0) + (im.pdf?.length || 0) + (im.text?.length || 0) * 3, 0);
  if (isPdf(f)) {
    if (f.size > MAX_PDF) throw new Error(t('aiPdfTooBig'));
    const url = await blobToDataURL(f);
    if (docs() >= 5 || bytes() + url.length > MAX_BYTES) throw new Error(t('aiTooMany'));
    return { pdf: url.split(',')[1], name: f.name || 'PDF' };
  }
  if (isSheet(f) || isWord(f) || isText(f)) {
    // Excel / Word / text: read here into plain text (the AI gets the table as CSV)
    if (f.size > 15e6) throw new Error(t('aiPdfTooBig'));
    if (docs() >= 5) throw new Error(t('aiTooMany'));
    let text;
    try {
      text = await fileToText(f);
    } catch (e) {
      throw new Error(`${t('aiFileUnreadable')}: ${f.name}`);
    }
    return { text, name: f.name, kind: isSheet(f) ? 'xls' : 'doc' };
  }
  let im;
  try {
    im = await sliceImage(f);
  } catch (e) {
    if (e.blank) throw new Error(`${t('aiImgBlank')}${f.name ? ': ' + f.name : ''}`);
    // HEIC or a format the browser can't draw: fall back to the plain compressor
    const url = await blobToDataURL(await S.compressImage(f, 1600));
    im = { parts: [url.split(',')[1]], preview: url };
  }
  const parts = c.images.reduce((n, x) => n + (x.parts?.length || 0), 0);
  if (parts + im.parts.length > MAX_PARTS || bytes() + im.parts.reduce((a, p) => a + p.length, 0) > MAX_BYTES) throw new Error(t('aiTooMany'));
  return im;
}

// ---------- rendering ----------
function draftCard(dr, vi, i) {
  const list = cats(dr.type);
  const c = cat(dr.type, dr.category);
  const k = `${vi}:${i}`;
  const sel = (f, opts, cur) =>
    `<select data-act="aid-field" data-k="${k}" data-f="${f}" ${dr.saved ? 'disabled' : ''}>${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const inp = (f, val, extra = '', cls = '') => `<input class="d-in ${cls}" value="${esc(val)}" data-act="aid-field" data-k="${k}" data-f="${f}" ${extra} ${dr.saved ? 'disabled' : ''}>`;
  // the tick and the icon stand in one narrow column, so the fields get the width (nothing is cut off)
  return `<div class="draft ${dr.on ? '' : 'off'} ${dr.saved ? 'saved' : ''}">
    <div class="d-side">${dr.saved ? '<span class="check">✓</span>' : `<input type="checkbox" ${dr.on ? 'checked' : ''} data-act="aid-toggle" data-k="${k}">`}
    ${catIcon(c)}</div>
    <div class="d-grid">
      <div class="wide">${sel('category', list.map((x) => [x.key, catName(x)]), dr.category)}</div>
      ${inp('amount', dr.amount, 'type="number" step="0.01" inputmode="decimal"')}
      ${sel('currency', CURRENCIES.map((x) => [x, x]), dr.currency)}
      ${sel('type', [['expense', t('expense')], ['income', t('income')]], dr.type)}
      ${sel('user', Object.values(S.MEMBERS).map((p) => [p.id, p.avatar + ' ' + p.name]), dr.user)}
      ${inp('date', dr.date, 'type="text"', 'wide')}
      ${inp('tag', dr.tag, `placeholder="${t('tagCol')}"`, 'wide')}
      <input class="d-in wide" placeholder="${t('note')}" value="${esc(dr.note)}" data-act="aid-field" data-k="${k}" data-f="note" ${dr.saved ? 'disabled' : ''}>
      ${dr.dup ? `<div class="wide dup">⚠️ ${dr.dupFam ? esc(t('famTwin', { what: dr.dupOf })) : dr.dupWeak ? t('aiDupWeak', { what: esc(dr.dupOf) }) : dr.dupOf ? t('aiDupOf', { what: esc(dr.dupOf) }) : t('aiDup')}</div>` : ''}
    </div>
  </div>`;
}

function fieldVal(x, f) {
  if (f === 'category') return catName(cat(x.type, x.category));
  if (f === 'type') return t(x.type);
  if (f === 'user') return S.MEMBERS[x.user]?.name || x.user;
  if (f === 'excluded') return x.excluded ? '✓' : '—';
  if (f === 'amount') return orig(x.amount, x.currency);
  return x[f] || '—';
}
function changeCard(ch, vi, i) {
  const x = ch.before;
  const c = cat(x.type, x.category);
  const k = `${vi}:${i}`;
  const L = FIELD_LABEL();
  return `<div class="draft change ${ch.kind} ${ch.on ? '' : 'off'} ${ch.done ? 'saved' : ''}">
    ${ch.done ? '<span class="check">✓</span>' : `<input type="checkbox" ${ch.on ? 'checked' : ''} data-act="aic-toggle" data-k="${k}">`}
    ${catIcon(c)}
    <div class="mid">
      <div class="t1"><span class="nm">${esc(catName(c))}</span><b class="ch-amt">${x.type === 'expense' ? '-' : '+'}${orig(x.amount, x.currency)}</b></div>
      <div class="t2">${x.date} · ${esc(S.MEMBERS[x.user]?.name || '')}${x.note ? ' · ' + esc(x.note) : ''}</div>
      ${ch.kind === 'delete'
        ? `<div class="ch-del">🗑 ${t('delete')}</div>`
        : `<div class="diffs">${ch.fields.map((f) => `<div><span>${L[f]}</span> <s>${esc(fieldVal(ch.before, f))}</s> → <b>${esc(fieldVal(ch.after, f))}</b></div>`).join('')}</div>`}
      ${ch.reason ? `<div class="t2">💬 ${esc(ch.reason)}</div>` : ''}
    </div>
  </div>`;
}

function undoBtn(id) {
  const e = readLog().find((x) => x.id === id);
  if (!e) return '';
  return e.undone ? `<p class="t2">↩️ ${t('undone')}</p>` : `<div class="applied"><span>✅ ${t('aiApplied')}: ${e.items.length}</span><button class="mini" data-act="ai-undo" data-id="${id}">↩️ ${t('undo')}</button></div>`;
}

function render() {
  const intro = `<div class="bubble ai intro">🔒 ${t('aiSafe')}<br><span class="t2">${t('aiPlaceholder')}</span></div>`;
  const items = chat.view
    .map((m, vi) => {
      if (m.who === 'me')
        return `<div class="bubble me">${m.images?.length ? `<div class="b-imgs">${m.images.map((p) => `<img src="${p}" alt="">`).join('')}</div>` : ''}${m.files?.length ? `<div class="b-files">${m.files.map((n) => `<span>${/\.(xlsx|xlsm|xls|ods|csv)$/i.test(n) ? '📊' : '📄'} ${esc(n)}</span>`).join('')}</div>` : ''}${esc(m.text)}</div>`;
      const pending = m.drafts ? m.drafts.filter((d) => d.on && !d.saved).length : 0;
      return `<div class="bubble ai ${m.error ? 'err' : ''}">${m.text ? esc(m.text).replace(/\n/g, '<br>') : ''}
        ${m.retry && vi === chat.view.length - 1 && !chat.busy ? `<button class="mini" data-act="aid-retry">↻ ${t('retry')}</button>` : ''}
        ${m.drafts ? `<div class="drafts">${m.drafts.length ? m.drafts.map((d, i) => draftCard(d, vi, i)).join('') : `<p class="t2">${t('aiNone')}</p>`}</div>
          ${m.drafts.some((d) => !d.saved) ? `<button class="primary wide-btn" data-act="aid-save" data-v="${vi}" ${pending ? '' : 'disabled'}>${t('aiAdd')} (${pending})</button>` : ''}` : ''}
        ${m.changes ? `<div class="drafts">${m.changes.map((ch, i) => changeCard(ch, vi, i)).join('')}</div>
          ${m.changes.some((c) => !c.done) && m.changes.length ? `<button class="primary wide-btn" data-act="aic-apply" data-v="${vi}" ${m.changes.some((c) => c.on && !c.done) ? '' : 'disabled'}>${t('aiApply')} (${m.changes.filter((c) => c.on && !c.done).length})</button>` : ''}` : ''}
        ${m.recs?.length ? `<div class="drafts">${m.recs.map((rc, i) => recCard(rc, vi, i)).join('')}</div>
          ${m.recs.some((c) => !c.done) ? `<button class="primary wide-btn" data-act="air-apply" data-v="${vi}" ${m.recs.some((c) => c.on && !c.done) ? '' : 'disabled'}>${t('save')} (${m.recs.filter((c) => c.on && !c.done).length})</button>` : ''}` : ''}
        ${m.logIds?.length ? m.logIds.map((id) => undoBtn(id)).join('') : ''}
      </div>`;
    })
    .join('');
  return `<div class="chat">${intro}${items}${chat.busy ? `<div class="bubble ai typing"><span class="spinner"></span> ${t('aiThinking')} <span class="secs"></span><button class="mini" data-act="aid-cancel">${t('cancel')}</button></div>` : ''}</div>`;
}

function footer() {
  if (!S.CLOUD && !window.__mockAI) return `<p class="t2 center">${t('aiLocal')}</p>`;
  const wait = chat.waiting || [];
  return `${chat.images.length || wait.length ? `<div class="thumbs small">${chat.images.map((im, i) => `<div class="thumb ${im.parts ? '' : 'pdf'}">${!im.parts ? `<span>${im.kind === 'xls' ? '📊' : '📄'}</span><small>${esc(im.name)}</small>` : `<img src="${im.preview}" alt="">`}<button data-act="aid-rm-img" data-i="${i}">×</button></div>`).join('')}${wait
    .map((w) => `<div class="thumb wait" role="status"><span class="spin"></span><small>${w.img ? t('aiPrepPhoto') : esc(w.name)}</small><button data-act="aid-rm-wait" data-id="${w.id}" aria-label="${t('cancel')}">×</button></div>`)
    .join('')}</div>` : ''}
  <div class="composer">
    <label class="icon-btn round attach" aria-label="${t('aiAddShot')}">${ICONS.image}<input type="file" accept="image/*" multiple data-act="aid-img" hidden></label>
    <label class="icon-btn round attach pdf-btn" aria-label="${t('aiAddPdf')}" title="${t('aiAddPdf')}">${ICONS.doc}<input type="file" accept="application/pdf,.pdf,.xlsx,.xls,.xlsm,.ods,.csv,.docx,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple data-act="aid-img" hidden></label>
    <textarea rows="1" data-act="aid-text" data-focus="aid-text" placeholder="${t('aiAsk')}…">${esc(chat.text)}</textarea>
    <button class="send" data-act="aid-send" ${chat.busy ? 'disabled' : ''} aria-label="${chat.adding ? t('aiPreparing') : 'send'}">${chat.adding ? '<span class="spin"></span>' : '↑'}</button>
  </div>`;
}

export function openAI(prefill = '') {
  if (!chat) chat = { msgs: [], view: [], busy: false, images: [], text: '' };
  if (prefill) chat.text = prefill;
  openPage(() => `✨ ${t('aiTitle')}`, render, {
    footer,
    action: () => (chat.view.length ? `<button class="link" data-act="aid-new">${t('clear')}</button>` : ''),
    after: (el) => {
      const ta = el.querySelector('textarea[data-act="aid-text"]');
      if (ta) ta.style.height = Math.min(120, ta.scrollHeight) + 'px';
    },
  });
  scrollDown();
}

const draftOf = (k) => {
  const [vi, i] = k.split(':').map(Number);
  return chat.view[vi].drafts[i];
};
on('ai', () => openAI());
on('aid-send', () => send());
on('aid-retry', () => {
  chat.view = chat.view.filter((m) => !m.retry);
  if (chat.recover) {
    // start clean from the last question the user asked (with its screenshots), the rest is dropped
    let i = chat.msgs.length - 1;
    while (i >= 0 && !(chat.msgs[i].role === 'user' && chat.msgs[i].content.some((b) => b.type !== 'tool_result'))) i--;
    if (i >= 0) {
      const q = chat.msgs[i];
      chat.msgs = [{ role: 'user', content: q.content.filter((b) => b.type !== 'tool_result') }];
    }
    chat.recover = false;
  }
  run();
});
on('aid-cancel', () => {
  chat.gen++; // the answer, if it still comes, is ignored
  chat.busy = false;
  chat.view.push({ who: 'ai', text: t('aiCancelled'), error: true, retry: true });
  refreshPages();
});
on('aid-new', () => {
  chat = { msgs: [], view: [], busy: false, images: [], text: '' };
  refreshPages();
});
on('aid-rm-img', (d) => (chat.images.splice(Number(d.i), 1), refreshPages()));
on('aid-rm-wait', (d) => ((chat.waiting = (chat.waiting || []).filter((w) => w.id !== Number(d.id))), refreshPages()));
on('aid-toggle', (d) => {
  const dr = draftOf(d.k);
  dr.on = !dr.on;
  refreshPages();
});
on('aid-save', (d) => {
  const m = chat.view[Number(d.v)];
  const chosen = m.drafts.filter((x) => x.on && !x.saved && x.amount > 0);
  const items = [];
  for (const x of chosen) {
    const bill = {
      id: uuid(), type: x.type, date: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.date) ? x.date : nowStr(),
      category: x.category, tag: x.tag || '', currency: x.currency, amount: Math.round(x.amount * 100) / 100,
      amountUSD: toUSD(x.amount, x.currency), user: x.user, note: x.note || '', excluded: false, reimbursed: false, receipts: [],
    };
    // a bill on the dates of a trip belongs to that trip
    bill.trip = (S.getSettings().trips || []).find((tr) => tr.from <= bill.date.slice(0, 10) && bill.date.slice(0, 10) <= tr.to)?.id || '';
    S.save(bill);
    items.push({ before: null, after: bill });
    x.saved = true;
  }
  if (items.length) (m.logIds ||= []).push(logAction(`＋ ${items.length}`, items));
  // say plainly what was left out and where the new bills went
  const left = m.drafts.filter((x) => !x.saved).length;
  const months = [...new Set(items.map((it) => it.after.date.slice(0, 7)))].filter((ym) => ym !== state.month);
  toast(`✅ ${t('aiAdded')}: ${chosen.length}` + (left ? ` · ${t('aiNotTicked', { n: left })}` : '') + (months.length ? ` · ${months.map((ym) => monthLabel(ym)).join(', ')}` : ''));
  refreshPages();
});
on('aic-toggle', (d) => {
  const [vi, i] = d.k.split(':').map(Number);
  const ch = chat.view[vi].changes[i];
  ch.on = !ch.on;
  refreshPages();
});
on('aic-apply', (d) => {
  const m = chat.view[Number(d.v)];
  const chosen = m.changes.filter((c) => c.on && !c.done && S.get(c.id));
  if (!chosen.length) return;
  if (chosen.length > 20 && !confirm(t('aiBigBatch', { n: chosen.length }))) return;
  const items = [];
  for (const c of chosen) {
    const before = { ...S.get(c.id) }; // the bill as it is now
    if (c.kind === 'delete') S.remove(c.id);
    else S.save({ ...c.after, deleted: false });
    items.push({ before, after: c.kind === 'delete' ? { ...before, deleted: true } : c.after });
    c.done = true;
  }
  const edits = chosen.filter((c) => c.kind === 'edit').length;
  (m.logIds ||= []).push(logAction(`✎ ${edits} · 🗑 ${chosen.length - edits}`, items));
  refreshPages();
});
on('air-toggle', (d) => {
  const [vi, i] = d.k.split(':').map(Number);
  const rc = chat.view[vi].recs[i];
  rc.on = !rc.on;
  refreshPages();
});
on('air-apply', async (d) => {
  const m = chat.view[Number(d.v)];
  const chosen = m.recs.filter((c) => c.on && !c.done);
  if (!chosen.length) return;
  let rules = [...(S.getSettings().recurring || [])];
  for (const rc of chosen) {
    if (rc.action === 'add') rules.push(rc.after);
    else if (rc.action === 'delete') rules = rules.filter((r) => r.id !== rc.after.id); // bills already added stay
    else rules = rules.map((r) => (r.id === rc.after.id ? rc.after : r));
    rc.done = true;
  }
  S.saveSetting('recurring', rules);
  refreshPages();
  const n = await runRecurring();
  toast(`🔁 ${t('recSaved')}: ${chosen.length}` + (n ? ` · ${t('recurringAdded')}: ${n}` : ''));
});
on('ai-undo', (d) => {
  undoAction(d.id);
  refreshPages();
});

// AI history page (Me → AI history): every applied AI action, with Undo.
export function openAIHistory() {
  openPage(
    () => t('aiHistory'),
    () => {
      const log = readLog();
      if (!log.length) return `<div class="empty">🕘<p>${t('aiNoHistory')}</p></div>`;
      return `<div class="card list">${log
        .map((e) => `<div class="bill hist ${e.undone ? 'excluded' : ''}"><div class="mid"><div class="t1">✨ ${esc(e.summary)}</div>
          <div class="t2">${new Date(e.at).toLocaleString()} · ${e.items.slice(0, 3).map((it) => esc(catName(cat((it.after || it.before).type, (it.after || it.before).category)))).join(', ')}${e.items.length > 3 ? '…' : ''}</div></div>
          ${e.undone ? `<span class="t2">${t('undone')}</span>` : `<button class="mini" data-act="ai-undo" data-id="${e.id}">↩️ ${t('undo')}</button>`}</div>`)
        .join('')}</div>`;
    },
  );
}
onChangeAct('aid-img', (el) => addImages([...el.files]));
onChangeAct('aid-field', (el) => {
  const dr = draftOf(el.dataset.k);
  const f = el.dataset.f;
  dr[f] = f === 'amount' ? readAmount(el.value) || 0 : f === 'date' ? readDate(el.value) : el.value;
  if (f === 'type') dr.category = cats(dr.type)[0].key;
  if (['type', 'amount', 'currency', 'date', 'category', 'tag'].includes(f)) markDup(dr);
  refreshPages();
});
onInput('aid-text', (el) => {
  chat.text = el.value;
  el.style.height = 'auto';
  el.style.height = Math.min(120, el.scrollHeight) + 'px';
});

// Paste a screenshot straight into the chat.
document.addEventListener('paste', (e) => {
  if (!chat || !topPage()?.el.querySelector('.chat')) return;
  const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
  if (files.length) {
    e.preventDefault();
    addImages(files);
  }
});
// Enter sends (Shift+Enter = new line) on a keyboard; on iPhone the ↑ button sends.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && e.target.dataset?.act === 'aid-text' && !/iPhone|iPad|Android/i.test(navigator.userAgent)) {
    e.preventDefault();
    send();
  }
});
export { closePage };
