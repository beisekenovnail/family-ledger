// "Me" tab: a short settings list. Every extra feature lives on its own page here.
import * as S from './store.js';
import { t, getLang, setLang, LANGS, catName, monthLabel, shortMonth, shortDate } from './i18n.js';
import { CATS, SWATCHES, EMOJIS } from './categories.js';
import { CURRENCIES, getRates, ratesUpdated, refreshRates, toUSD } from './rates.js';
import {
  $, esc, money, orig, conv, addMonths, inScope, fromMain, mainCur, SYM, today, uuid, state, memberName, cats, cat, catIcon, catIconId, catEmojiText, data, ICONS,
  on, onChangeAct, onInput, hooks, openPage, refreshPages, closePage, seg, toast, download, getPrefs, setPref, applyTheme, feature,
} from './util.js';
import { pinEnabled, setPin, clearPin } from './lock.js';
import { svgIcon, inkFor, ICON_IDS } from './caticons.js';
import { nextDate, runRecurring, upcoming, amountFor, cleanRule } from './recurring.js';
import { openExport } from './export.js';
import { openAIHistory } from './ai.js';
import { shown } from './translate.js';

// Budgets live in settings.budgets: "<scope>" is the plan for every month, "<scope>@YYYY-MM" a plan
// for one month only (it wins over the default). { income, savings, total, cats } — all in USD.
export const budgetFor = (scope, ym) => {
  const all = S.getSettings().budgets || {};
  return (ym && all[`${scope}@${ym}`]) || all[scope] || null;
};

// ---------- Me ----------
function row(act, ico, label, value = '', v = '') {
  return `<button class="row" data-act="${act}" ${v ? `data-v="${v}"` : ''}><span class="r-ico">${ico}</span><span class="r-label">${label}</span><span class="r-val">${value}</span>${ICONS.chevron}</button>`;
}
function syncText(st) {
  if (!S.CLOUD) return t('localMode');
  const n = st.pending + st.pendingSettings;
  if (!st.online) return t('offline');
  if (st.sending) return `⏳ ${t('syncSending', { n })}`;
  if (st.error) return '⚠️ ' + esc(st.error);
  if (n) return `⏳ ${n} ${t('pending')}${st.netFail ? ' · 🐢 ' + t('syncSlow') : ''}`;
  return '☁️ ' + t('cloudMode');
}

export function viewMe() {
  const p = S.MEMBERS[state.me];
  const st = S.getStatus();
  const th = getPrefs().theme;
  return `<header class="top"><div class="top-row"><h1>${t('settings')}</h1></div></header>
  <div class="content">
    <div class="card pad profile">
      <span class="avatar big" style="background:${p.bg}">${p.avatar}</span>
      <div><b>${p.name}</b><div class="t2">${t('login')}: ${p.id}</div><div class="t2 sync-${!S.CLOUD ? 'local' : !st.online || st.error ? 'off' : 'ok'}">${syncText(st)}</div></div>
    </div>
    <div class="group">
      ${row('pg-categories', '🏷️', t('categories'))}
      ${row('budget-edit-all', '🎯', t('budget'))}
      ${row('pg-recurring', '🔁', t('recurring'), String((S.getSettings().recurring || []).length || ''))}
      ${row('pg-dups', '👯', t('dupsTitle'), String(S.lookAlikePairs().length || ''))}
      ${row('pg-export', '📊', t('excelIO'))}
    </div>
    <div class="group">
      ${row('pg-language', '🌐', t('language'), LANGS.find(([v]) => v === getLang())[1])}
      ${row('pg-currency', '💱', t('currency'), `${SYM[mainCur()]} ${mainCur()}`)}
      ${row('pg-appearance', '🎨', t('appearance'), t({ auto: 'themeAuto', light: 'themeLight', dark: 'themeDark' }[th]))}
      ${row('pg-security', '🔒', t('security'), pinEnabled() ? t('on') : t('off'))}
      ${row('pg-features', '🧩', t('features'))}
    </div>
    <div class="group">
      ${row('pg-sync', '☁️', t('syncBackup'), st.pending ? `⏳ ${st.pending}` : '')}
      ${row('pg-trash', '🗑', t('trash'), String(S.trash().length || ''))}
      ${row('pg-ai-history', '🕘', t('aiHistory'))}
      ${row('pg-password', '🔑', t('changePassword'))}
    </div>
    <button class="danger" data-act="sign-out">${t('signOut')}</button>
    <p class="muted small center">${t('installHint')}</p>
  </div>`;
}

on('sign-out', async () => {
  await S.signOut();
  hooks.signedOut?.();
});
on('pg-export', () => openExport());

// ---------- similar bills: the same money maybe recorded twice ----------
const dupKind = (a, b) =>
  a.user === b.user ? 'dupsKindSame' : S.SPOUSE_CATS.includes(a.category) !== S.SPOUSE_CATS.includes(b.category) ? 'dupsKindSpouse' : 'dupsKindBoth';
function dupBill(x) {
  const c = cat(x.type, x.category);
  const own = x.currency !== mainCur() ? `<small>${money(x.amountUSD)}</small>` : '';
  return `<div class="bill dup-bill">${catIcon(c)}<div class="mid">
      <div class="t1"><span class="nm">${esc(catName(c))}</span>${x.tag ? `<span class="tag">${esc(shown(x, x.tag))}</span>` : ''}</div>
      <div class="t2">${x.date.slice(5, 16).replace('-', '.')} · ${esc(memberName(x.user))}${x.note ? ' · ' + esc(shown(x, x.note)) : ''}</div>
      <div class="dup-acts"><button class="link" data-act="dup-excl" data-id="${x.id}">${t('dupsExclude')}</button><button class="link danger-text" data-act="dup-del" data-id="${x.id}">${t('delete')}</button></div>
    </div><div class="right"><div class="amt ${x.type}">${x.type === 'expense' ? '-' : '+'}${orig(x.amount, x.currency)}</div>${own}</div></div>`;
}
on('pg-dups', () =>
  openPage(
    () => t('dupsTitle'),
    () => {
      const pairs = S.lookAlikePairs();
      if (!pairs.length) return `<div class="empty">👍<p>${t('dupsNone')}</p></div>`;
      return `<p class="t2 dup-hint">${t('dupsHint')}</p>${pairs
        .slice(0, 100)
        .map(
          ([a, b]) => `<div class="card dup-pair">
        <div class="dup-kind">${t(dupKind(a, b))}</div>
        <div class="list">${dupBill(a)}${dupBill(b)}</div>
        <button class="secondary dup-ok" data-act="dup-ok" data-a="${a.id}" data-b="${b.id}">✓ ${t('dupsDifferent')}</button>
      </div>`,
        )
        .join('')}`;
    },
  ),
);
on('dup-ok', (d) => {
  S.markPairDifferent(d.a, d.b);
  refreshPages();
  hooks.renderMain?.();
});
on('dup-excl', (d) => {
  const x = S.get(d.id);
  if (!x) return;
  S.save({ ...x, excluded: true });
  toast('✓ ' + t('excluded'));
  refreshPages();
  hooks.renderMain?.();
});
on('dup-del', (d) => {
  S.remove(d.id); // goes to Recently deleted and can be restored
  toast('🗑 ' + t('dupsDeleted'));
  refreshPages();
  hooks.renderMain?.();
});
on('pg-ai-history', () => openAIHistory());

// ---------- language ----------
on('pg-language', () =>
  openPage(
    () => t('language'),
    () => `<div class="group">${LANGS.map(([v, l]) => `<button class="row" data-act="set-lang" data-v="${v}"><span class="r-label">${l}</span>${getLang() === v ? '<span class="r-check">✓</span>' : ''}</button>`).join('')}</div>`,
  ),
);
on('set-lang', (d) => {
  setLang(d.v);
  hooks.renderMain();
  refreshPages();
});

// ---------- currency ----------
on('pg-currency', () =>
  openPage(
    () => t('currency'),
    () => {
      const rates = getRates();
      const upd = ratesUpdated();
      const pr = getPrefs();
      return `<p class="f-label">${t('currency')} · ${t('stats')}, ${t('budget')}</p>
      <div class="group">${CURRENCIES.map((c) => `<button class="row" data-act="set-main-cur" data-v="${c}"><span class="r-ico cur-ico">${SYM[c]}</span><span class="r-label">${c}</span>${mainCur() === c ? '<span class="r-check">✓</span>' : ''}</button>`).join('')}</div>
      <p class="f-label">${t('defaultCurrency')}</p>
      ${seg('set-def-cur', pr.defaultCurrency || 'USD', CURRENCIES.map((c) => [c, c]), 'full small')}
      <p class="f-label">${t('ratesTitle')}</p>
      <div class="card pad"><div class="rates">${CURRENCIES.filter((c) => c !== 'USD')
        .map((c) => `<div class="rate"><small>1 USD =</small><b>${rates[c].toLocaleString('en-US', { maximumFractionDigits: 2 })} ${c}</b></div>`)
        .join('')}</div>
      <p class="t2">${t('ratesNote')}${upd ? `<br>${t('ratesUpdated')}: ${new Date(upd).toLocaleString()}` : ''}</p>
      <button class="secondary" data-act="rates-refresh">↻ ${t('update')}</button></div>`;
    },
  ),
);
on('set-main-cur', (d) => {
  setPref('mainCurrency', d.v);
  hooks.renderMain();
  refreshPages();
});
on('set-def-cur', (d) => (setPref('defaultCurrency', d.v), refreshPages()));
on('rates-refresh', async () => {
  await refreshRates(true);
  hooks.renderMain();
  refreshPages();
  toast('✓ ' + t('ratesUpdated'));
});

// ---------- appearance ----------
on('pg-appearance', () =>
  openPage(
    () => t('appearance'),
    () => `<p class="f-label">${t('theme')}</p>${seg('set-theme', getPrefs().theme, [['auto', t('themeAuto')], ['light', t('themeLight')], ['dark', t('themeDark')]], 'full')}`,
  ),
);
on('set-theme', (d) => {
  setPref('theme', d.v);
  applyTheme();
  hooks.renderMain();
  refreshPages();
});

// ---------- features ----------
on('pg-features', () =>
  openPage(
    () => t('features'),
    () => `<p class="t2">${t('featuresHint')}</p><div class="group">
      ${[['ai', t('featAI')], ['calendar', t('featCalendar')]]
        .map(([k, l]) => `<label class="row switch-row"><span class="r-label">${l}</span><input type="checkbox" class="switch" data-act="set-feature" data-v="${k}" ${feature(k) ? 'checked' : ''}></label>`)
        .join('')}</div>`,
  ),
);
onChangeAct('set-feature', (el) => {
  setPref('features', { ...getPrefs().features, [el.dataset.v]: el.checked });
  hooks.renderMain();
});

// ---------- passcode ----------
const pin = { a: '', b: '' };
on('pg-security', () => {
  pin.a = pin.b = '';
  openPage(
    () => t('security'),
    () =>
      pinEnabled()
        ? `<div class="card pad center"><div class="big-emoji">🔒</div><b>${t('pinOn')}</b><p class="t2">${t('pinHint')}</p><button class="danger" data-act="pin-off">${t('removePin')}</button></div>`
        : `<div class="card pad"><p class="t2">${t('pinHint')}</p>
          <label class="f-label">${t('newPin')}<input class="field pin-in" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" autocomplete="off" data-act="pin-a" data-focus="pin-a"></label>
          <label class="f-label">${t('repeatPin')}<input class="field pin-in" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" autocomplete="off" data-act="pin-b" data-focus="pin-b"></label>
          <button class="primary wide-btn" data-act="pin-set">${t('setPin')}</button></div>`,
  );
});
onInput('pin-a', (el) => (pin.a = el.value.replace(/\D/g, '')));
onInput('pin-b', (el) => (pin.b = el.value.replace(/\D/g, '')));
on('pin-set', async () => {
  if (!/^\d{4}$/.test(pin.a)) return toast(t('newPin'));
  if (pin.a !== pin.b) return toast(t('wrongPin'));
  await setPin(pin.a);
  toast('🔒 ' + t('pinSet'));
  refreshPages();
  hooks.renderMain();
});
on('pin-off', () => {
  clearPin();
  refreshPages();
  hooks.renderMain();
});

// ---------- password ----------
const pw = { v: '' };
on('pg-password', () => {
  pw.v = '';
  const p = S.MEMBERS[state.me];
  openPage(
    () => t('changePassword'),
    () => `<form id="pw-form" class="card pad row-form">
      <input type="text" name="username" value="${p.id}" autocomplete="username" hidden>
      <input class="field" type="password" name="pw" placeholder="${t('newPassword')}" minlength="6" required autocomplete="new-password">
      <button class="primary" type="submit">${t('changePassword')}</button></form>`,
  );
});
on('submit:pw-form', async (form) => {
  const v = new FormData(form).get('pw');
  if (v.length < 6) return toast(t('pwShort'));
  try {
    await S.changePassword(state.me, v);
    toast('✓ ' + t('passwordChanged'));
    closePage();
  } catch (err) {
    toast('⚠️ ' + err.message);
  }
});

// ---------- trash ----------
on('pg-trash', () =>
  openPage(
    () => t('trash'),
    () => {
      const list = S.trash().slice(0, 200);
      return list.length
        ? `<div class="card list">${list
            .map((x) => {
              const c = cat(x.type, x.category);
              return `<div class="bill">${catIcon(c)}<div class="mid"><div class="t1"><span class="nm">${esc(catName(c))}</span></div><div class="t2">${x.date} · ${esc(memberName(x.user))}${x.note ? ' · ' + esc(x.note) : ''}</div></div>
              <div class="right"><div class="amt">${x.type === 'expense' ? '-' : '+'}${money(x.amountUSD)}</div><button class="mini" data-act="restore" data-id="${x.id}">${t('restore')}</button></div></div>`;
            })
            .join('')}</div>`
        : `<div class="empty">🗑<p>${t('trashEmpty')}</p></div>`;
    },
  ),
);
on('restore', (d) => {
  S.restore(d.id);
  toast('↩️ ' + t('restore'));
});

// ---------- sync & backup ----------
on('pg-sync', () =>
  openPage(
    () => t('syncBackup'),
    () => {
      const st = S.getStatus();
      return `<div class="card pad">
        <p>${syncText(st)}</p>
        ${st.lastSync ? `<p class="t2">${t('synced')}: ${new Date(st.lastSync).toLocaleString()}</p>` : ''}
        <p class="t2">${data().list.length} ${t('records')}</p>
        ${S.CLOUD ? `<button class="secondary" data-act="sync-now">↻ ${t('syncNow')}</button>` : ''}
      </div>
      <div class="card pad">
        <button class="secondary" data-act="export-json">⬇️ ${t('exportJson')}</button>
        <button class="secondary" data-act="pg-export">📊 ${t('excelIO')}</button>
        <details class="import">
          <summary>⬆️ ${t('importData')}</summary>
          <p class="t2">${t('importHint')}</p>
          <label class="secondary file">${t('chooseJson')}<input type="file" accept="application/json,.json" id="imp-json" data-act="imp-pick"></label>
          <label class="secondary file">${t('chooseImages')}<input type="file" accept="image/*" multiple id="imp-img" data-act="imp-pick"></label>
          <p class="t2" id="imp-files"></p>
          <button class="primary wide-btn" data-act="import">${t('importData')}</button>
          <p class="t2" id="imp-status"></p>
        </details>
      </div>`;
    },
  ),
);
on('sync-now', async () => {
  await S.flush();
  await S.pull();
  toast('✓ ' + t('synced'));
  refreshPages();
});
on('export-json', () => download(`family-ledger-backup-${today()}.json`, S.exportJSON(), 'application/json'));
onChangeAct('imp-pick', () => {
  const j = $('#imp-json')?.files[0];
  const n = $('#imp-img')?.files.length || 0;
  $('#imp-files').textContent = `${j ? '📄 ' + j.name : ''} ${n ? '📷 ' + n : ''}`;
});
on('import', async () => {
  const jf = $('#imp-json')?.files[0];
  const imgs = [...($('#imp-img')?.files || [])];
  const out = $('#imp-status');
  if (!jf && !imgs.length) return;
  try {
    out.textContent = t('importing');
    const json = jf ? JSON.parse(await jf.text()) : { transactions: [] };
    const n = await S.importData(json, imgs, (msg) => (out.textContent = `${t('importing')} ${msg}`));
    out.textContent = `✅ ${t('imported')}: ${n} ${t('records')}, ${imgs.length} 📷`;
  } catch (err) {
    out.textContent = '⚠️ ' + (err.message || err);
  }
});

// ---------- budget editor (monthly plan) ----------
const bud = { scope: 'all', ym: '', only: false, income: '', savings: '', total: '', cats: {} };
const toInput = (usd) => (usd ? String(Math.round(conv(usd) * 100) / 100) : '');
const n0 = (v) => (Number(v) > 0 ? Number(v) : 0);
function loadBudget(scope) {
  const all = S.getSettings().budgets || {};
  const own = all[`${scope}@${bud.ym}`];
  const b = own || all[scope] || {};
  Object.assign(bud, { scope, only: !!own, income: toInput(b.income), savings: toInput(b.savings), total: toInput(b.total) });
  bud.cats = Object.fromEntries(Object.entries(b.cats || {}).map(([k, v]) => [k, toInput(v)]));
}
// income actually received in a month, for the "last month" hint
function incomeOf(scope, ym) {
  return data().list.filter((x) => x.type === 'income' && !x.excluded && x.date.startsWith(ym) && (scope === 'all' || x.user === scope)).reduce((s, x) => s + x.amountUSD, 0);
}
function planSummary() {
  const sym = SYM[mainCur()];
  const f = (v) => sym + Math.round(v).toLocaleString('en-US');
  const inc = n0(bud.income), sav = n0(bud.savings);
  const alloc = Object.values(bud.cats).reduce((s, v) => s + n0(v), 0);
  if (!inc) return `<p class="t2">${t('planHint')}</p>`;
  const free = inc - sav - alloc;
  const w = (v) => Math.max(0, Math.min(100, (v / inc) * 100));
  return `<div class="plan-bar"><span class="pb-sav" style="width:${w(sav)}%"></span><span class="pb-alloc" style="width:${w(alloc)}%"></span></div>
    <div class="plan-legend">
      <span><i class="dot pb-sav"></i>${t('planSavings')} <b>${f(sav)}</b></span>
      <span><i class="dot pb-alloc"></i>${t('planAllocated')} <b>${f(alloc)}</b></span>
      <span class="${free < 0 ? 'expense' : 'income'}"><i class="dot pb-free"></i>${free < 0 ? t('planOverBy', { x: f(-free) }) : `${t('planFree')} <b>${f(free)}</b>`}</span>
    </div>`;
}
const updatePlan = () => {
  const el = document.getElementById('plan-sum');
  if (el) el.innerHTML = planSummary();
};
export function openBudgetEditor(scope = 'all', ym = state.month) {
  bud.ym = ym;
  loadBudget(scope);
  openPage(
    () => t('budget'),
    () => {
      const me = state.me;
      const other = me === 'nail' ? 'wanting' : 'nail';
      const sym = SYM[mainCur()];
      const last = incomeOf(bud.scope, addMonths(bud.ym, -1));
      return `<p class="f-label">${t('budgetFor')}</p>
      ${seg('bud-scope', bud.scope, [['all', t('together')], [me, memberName(me)], [other, memberName(other)]], 'full')}
      <p class="f-label">${t('planApply')}</p>
      ${seg('bud-only', bud.only ? '1' : '0', [['0', t('everyMonth')], ['1', t('onlyMonth', { m: monthLabel(bud.ym) })]], 'full')}
      <div class="card pad plan-card">
        <label class="f-label">${t('planIncome')}, ${sym}</label>
        <input class="field big-input" type="number" inputmode="decimal" min="0" placeholder="0" value="${bud.income}" data-act="bud-income" data-focus="bud-income">
        ${last ? `<button class="link small" data-act="bud-lastinc" data-v="${Math.round(conv(last))}">${t('fromLastMonth', { x: money(last) })} ↵</button>` : ''}
        <label class="f-label">${t('planSavings')}, ${sym}</label>
        <input class="field" type="number" inputmode="decimal" min="0" placeholder="0" value="${bud.savings}" data-act="bud-savings" data-focus="bud-savings">
        <div id="plan-sum">${planSummary()}</div>
      </div>
      <label class="f-label">${t('budgetTotal').replace('US$', sym)}</label>
      <div class="row-input"><input class="field" type="number" inputmode="decimal" min="0" step="1" placeholder="${t('noLimit')}" value="${bud.total}" data-act="bud-total" data-focus="bud-total">
        <button class="mini" data-act="bud-catsum">${t('useCatSum')}</button></div>
      <p class="f-label">${t('budgetCatsHint').replace('US$', sym)}</p>
      <div class="card list">${cats('expense')
        .map(
          (c) => `<label class="bill bud-row">${catIcon(c)}<span class="mid">${esc(catName(c))}</span>
            <input class="field small-input" type="number" inputmode="decimal" min="0" placeholder="—" value="${bud.cats[c.key] || ''}" data-act="bud-cat" data-k="${esc(c.key)}" data-focus="bud-${esc(c.key)}"></label>`,
        )
        .join('')}</div>`;
    },
    { footer: () => `<button class="primary wide-btn" data-act="bud-save">${t('save')}</button>` },
  );
}
on('budget-edit-all', () => openBudgetEditor(state.scope));
on('bud-scope', (d) => {
  loadBudget(d.v);
  refreshPages();
});
on('bud-only', (d) => ((bud.only = d.v === '1'), refreshPages()));
onInput('bud-income', (el) => ((bud.income = el.value), updatePlan()));
onInput('bud-savings', (el) => ((bud.savings = el.value), updatePlan()));
onInput('bud-total', (el) => (bud.total = el.value));
onInput('bud-cat', (el) => ((bud.cats[el.dataset.k] = el.value), updatePlan()));
on('bud-lastinc', (d) => ((bud.income = d.v), refreshPages()));
on('bud-catsum', () => {
  const sum = Object.values(bud.cats).reduce((s, v) => s + n0(v), 0);
  bud.total = sum ? String(Math.round(sum * 100) / 100) : '';
  refreshPages();
});
on('bud-save', () => {
  const num = (v) => (Number(v) > 0 ? fromMain(Number(v)) : 0);
  const catsOut = {};
  for (const [k, v] of Object.entries(bud.cats)) if (num(v)) catsOut[k] = num(v);
  const all = { ...(S.getSettings().budgets || {}) };
  const plan = { income: num(bud.income), savings: num(bud.savings), total: num(bud.total), cats: catsOut };
  if (bud.only) all[`${bud.scope}@${bud.ym}`] = plan;
  else {
    all[bud.scope] = plan;
    delete all[`${bud.scope}@${bud.ym}`];
  }
  S.saveSetting('budgets', all);
  toast('✓ ' + t('saved'));
  closePage();
  hooks.renderMain();
});

// ---------- categories ----------
const cm = { type: 'expense' };
const fullList = (type) =>
  cats(type, { all: true }).map((c) => ({ key: c.key, en: c.en, zh: c.zh, ru: c.ru, kk: c.kk, emoji: c.emoji, bg: c.bg, hidden: !!c.hidden, icon: c.icon, defEmoji: c.defEmoji }));
function saveCats(type, list) {
  const all = { ...(S.getSettings().categories || {}) };
  all[type] = list;
  S.saveSetting('categories', all);
}

export function openCategories(type = 'expense') {
  cm.type = type;
  openPage(
    () => t('categories'),
    () => {
      const list = fullList(cm.type);
      const shown = list.filter((c) => !c.hidden);
      const hidden = list.filter((c) => c.hidden);
      return `${seg('cm-type', cm.type, [['expense', t('expense')], ['income', t('income')]], 'full')}
      <p class="t2">${t('catHint')}</p>
      <button class="secondary" data-act="cm-add">＋ ${t('addCategory')}</button>
      <div class="card list cm-list">${shown
        .map(
          (c, i) => `<div class="bill cm-row">
          <button class="cm-main" data-act="cm-edit" data-k="${esc(c.key)}">${catIcon(c)}<span class="mid">${esc(catName(c))}</span></button>
          <button class="icon-btn" data-act="cm-move" data-k="${esc(c.key)}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="up">${ICONS.up}</button>
          <button class="icon-btn" data-act="cm-move" data-k="${esc(c.key)}" data-d="1" ${i === shown.length - 1 ? 'disabled' : ''} aria-label="down">${ICONS.down}</button>
        </div>`,
        )
        .join('')}</div>
      ${
        hidden.length
          ? `<p class="f-label">${t('removed')}</p><div class="card list">${hidden
              .map((c) => `<div class="bill">${catIcon(c)}<span class="mid">${esc(catName(c))}</span><button class="mini" data-act="cm-unhide" data-k="${esc(c.key)}">${t('restoreCat')}</button></div>`)
              .join('')}</div>`
          : ''
      }
      <button class="link center-block" data-act="cm-reset">${t('resetCats')}</button>`;
    },
  );
}
on('pg-categories', () => openCategories('expense'));
on('cm-type', (d) => ((cm.type = d.v), refreshPages()));
on('cm-move', (d) => {
  const list = fullList(cm.type);
  const shown = list.filter((c) => !c.hidden);
  const i = shown.findIndex((c) => c.key === d.k);
  const j = i + Number(d.d);
  if (i < 0 || j < 0 || j >= shown.length) return;
  [shown[i], shown[j]] = [shown[j], shown[i]];
  saveCats(cm.type, [...shown, ...list.filter((c) => c.hidden)]);
});
on('cm-unhide', (d) => saveCats(cm.type, fullList(cm.type).map((c) => (c.key === d.k ? { ...c, hidden: false } : c))));
on('cm-reset', () => {
  if (!confirm(t('resetConfirm'))) return;
  const own = fullList(cm.type).filter((c) => !CATS[cm.type].some((d) => d.key === c.key)).map((c) => ({ ...c, hidden: true }));
  saveCats(cm.type, [...CATS[cm.type].map((c) => ({ ...c })), ...own]);
});

// category edit form
const cf = { key: null, en: '', zh: '', ru: '', kk: '', emoji: 'i:tag', bg: SWATCHES[0] };
// The drawn icon the form currently shows, if any (to mark it in the grid).
const cfIcon = () => catIconId({ emoji: cf.emoji, icon: cf.icon, defEmoji: cf.defEmoji });
function openCatForm(key) {
  const c = key ? fullList(cm.type).find((x) => x.key === key) : null;
  const d = c && CATS[cm.type].find((x) => x.key === c.key);
  Object.assign(cf, c
    ? { key: c.key, en: c.en || '', zh: c.zh || '', ru: c.ru || '', kk: c.kk || '', emoji: c.emoji, bg: c.bg, icon: d?.icon, defEmoji: d?.defEmoji }
    : { key: null, en: '', zh: '', ru: '', kk: '', emoji: 'i:tag', bg: SWATCHES[(Math.random() * SWATCHES.length) | 0], icon: null, defEmoji: null });
  openPage(
    () => (cf.key ? t('editCategory') : t('addCategory')),
    () => `<div class="cf-preview">${catIcon({ emoji: cf.emoji, bg: cf.bg, icon: cf.icon, defEmoji: cf.defEmoji }, 'ico huge')}<b>${esc(cf[getLang()] || cf.en || cf.zh || cf.ru || cf.kk || '…')}</b></div>
      <p class="f-label">${t('catNameLabel')}</p>
      <div class="card pad names">
        ${[['en', t('nameEn')], ['zh', t('nameZh')], ['ru', t('nameRu')], ['kk', t('nameKk')]]
          .map(([l, lab]) => `<label><span>${lab}</span><input class="field" value="${esc(cf[l])}" data-act="cf-name" data-l="${l}" data-focus="cf-${l}" maxlength="40"></label>`)
          .join('')}
      </div>
      <p class="f-label">${t('icon')}</p>
      <div class="emoji-grid drawn-grid" style="color:${inkFor(cf.bg)}">${ICON_IDS.map((id) => `<button class="${cfIcon() === id ? 'on' : ''}" data-act="cf-emoji" data-v="i:${id}" aria-label="${id}">${svgIcon(id)}</button>`).join('')}</div>
      <div class="emoji-grid">${EMOJIS.map((e) => `<button class="${cf.emoji === e ? 'on' : ''}" data-act="cf-emoji" data-v="${e}">${e}</button>`).join('')}
        <input class="field emoji-in" placeholder="✏️" maxlength="4" data-act="cf-emoji-in" aria-label="${t('icon')}"></div>
      <p class="f-label">${t('color')}</p>
      <div class="swatches">${SWATCHES.map((s) => `<button class="${cf.bg === s ? 'on' : ''}" style="background:${s}" data-act="cf-bg" data-v="${s}" aria-label="${s}"></button>`).join('')}</div>
      ${cf.key ? `<button class="danger" data-act="cf-hide">${t('removeCat')}</button>` : ''}`,
    { footer: () => `<button class="primary wide-btn" data-act="cf-save">${t('save')}</button>` },
  );
}
on('cm-add', () => openCatForm(null));
on('cm-edit', (d) => openCatForm(d.k));
onInput('cf-name', (el) => (cf[el.dataset.l] = el.value));
on('cf-emoji', (d) => ((cf.emoji = d.v), refreshPages()));
onChangeAct('cf-emoji-in', (el) => {
  const m = el.value.match(/\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}️?)*/u);
  if (m) cf.emoji = m[0];
  refreshPages();
});
on('cf-bg', (d) => ((cf.bg = d.v), refreshPages()));
on('cf-save', () => {
  const names = { en: cf.en.trim(), zh: cf.zh.trim(), ru: cf.ru.trim(), kk: cf.kk.trim() };
  const first = names.en || names.zh || names.ru || names.kk;
  if (!first) return toast(t('catNameLabel') + '?');
  const list = fullList(cm.type);
  if (cf.key) {
    saveCats(cm.type, list.map((c) => (c.key === cf.key ? { ...c, ...names, emoji: cf.emoji, bg: cf.bg } : c)));
  } else {
    let key = first;
    for (let n = 2; list.some((c) => c.key === key) || CATS[cm.type].some((c) => c.key === key); n++) key = `${first} ${n}`;
    const shown = list.filter((c) => !c.hidden);
    saveCats(cm.type, [...shown, { key, ...names, emoji: cf.emoji, bg: cf.bg, hidden: false }, ...list.filter((c) => c.hidden)]);
  }
  toast('✓ ' + t('saved'));
  closePage();
});
on('cf-hide', () => {
  if (!confirm(t('removeCatConfirm'))) return;
  saveCats(cm.type, fullList(cm.type).map((c) => (c.key === cf.key ? { ...c, hidden: true } : c)));
  closePage();
});

// ---------- recurring ----------
on('pg-recurring', () =>
  openPage(
    () => t('recurring'),
    () => {
      const rules = S.getSettings().recurring || [];
      const freqName = { monthly: t('freqM'), weekly: t('freqW'), yearly: t('freqY') };
      return `${rules.length ? '' : `<div class="empty small">🔁<p class="t2">${t('noRecurring')}</p></div>`}
      ${rules.length ? `<div class="card list">${rules
        .map((r) => {
          const c = cat(r.type, r.category);
          const nx = nextDate(r);
          return `<div class="bill ${r.paused ? 'excluded' : ''}" data-act="rec-edit" data-id="${r.id}">${catIcon(c)}<div class="mid">
            <div class="t1"><span class="nm">${esc(r.note || catName(c))}</span></div>
            <div class="t2">${S.MEMBERS[r.user]?.avatar || ''} ${freqName[r.freq]} · ${r.paused ? t('paused') : nx ? `→ ${shortDate(nx)}${nx.slice(0, 4) !== today().slice(0, 4) ? ' ' + nx.slice(0, 4) : ''}` : t('recEnded')}</div></div>
            <div class="right"><div class="amt ${r.type}">${r.type === 'expense' ? '-' : '+'}${orig(nx ? amountFor(r, nx) : r.amount, r.currency)}</div></div></div>`;
        })
        .join('')}</div>` : ''}`;
    },
    { footer: () => `<button class="primary wide-btn" data-act="rec-new">＋ ${t('addRecurring')}</button>` },
  ),
);
const rf = {};
function openRecForm(rule) {
  Object.assign(rf, rule
    ? { ...rule, amount: String(rule.amount || ''), amounts: { ...(rule.amounts || {}) }, end: rule.end || '' }
    : { id: null, type: 'expense', category: cats('expense')[0].key, amount: '', currency: getPrefs().defaultCurrency || 'USD', user: state.me, freq: 'monthly', start: today(), end: '', tag: '', note: '', paused: false, amounts: {} });
  openPage(
    () => (rf.id ? t('editRecurring') : t('addRecurring')),
    () => `${seg('rf-type', rf.type, [['expense', t('expense')], ['income', t('income')]], 'full')}
      <label class="f-label">${t('category')}</label>
      <select class="field" data-act="rf-cat">${cats(rf.type).map((c) => `<option value="${esc(c.key)}" ${c.key === rf.category ? 'selected' : ''}>${catEmojiText(c)}${esc(catName(c))}</option>`).join('')}</select>
      <label class="f-label">${t('amount')}</label>
      <div class="two"><input class="field" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(rf.amount)}" data-act="rf-amount" data-focus="rf-amount">
        <select class="field" data-act="rf-cur">${CURRENCIES.map((c) => `<option ${c === rf.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <label class="f-label">${t('paidBy')}</label>
      ${seg('rf-user', rf.user, Object.values(S.MEMBERS).map((p) => [p.id, `${p.avatar} ${p.name}`]), 'full')}
      <label class="f-label">${t('frequency')}</label>
      ${seg('rf-freq', rf.freq, [['weekly', t('freqW')], ['monthly', t('freqM')], ['yearly', t('freqY')]], 'full small')}
      <div class="two"><label class="f-label">${t('startDate')}<input class="field" type="date" value="${rf.start}" data-act="rf-start"></label>
        <label class="f-label">${t('recEnd')}<input class="field" type="date" value="${rf.end || ''}" min="${rf.start}" data-act="rf-end"></label></div>
      ${monthAmounts()}
      <label class="f-label">${t('note')}</label>
      <input class="field" value="${esc(rf.note)}" data-act="rf-note" data-focus="rf-note" maxlength="100">
      <label class="f-label">${t('tagCol')}</label>
      <input class="field" value="${esc(rf.tag)}" data-act="rf-tag" data-focus="rf-tag" maxlength="40">
      ${rf.id ? `<div class="two"><button class="secondary" data-act="rf-pause">${rf.paused ? t('resume') : t('pause')}</button><button class="secondary danger-text" data-act="rf-delete">${t('delete')}</button></div>` : ''}`,
    { footer: () => `<button class="primary wide-btn" data-act="rf-save">${t('save')}</button>` },
  );
}
// The next 12 due dates with their amounts: a different amount can be planned for any of them
// (empty = the usual amount, 0 = skip that time).
function monthAmounts() {
  const rule = cleanRule({ ...rf, amount: Number(rf.amount) || 0 });
  const dates = upcoming(rule, 12, true);
  if (!dates.length) return '';
  const seen = new Set();
  const months = dates.map((d) => d.slice(0, 7)).filter((ym) => !seen.has(ym) && seen.add(ym));
  const set = months.filter((ym) => rf.amounts?.[ym] !== undefined).length;
  const open = rf.monthsOpen || set > 0;
  const head = `<button class="secondary rec-toggle" data-act="rf-months">📅 ${t('recAmounts')}${set ? ` · ${set}` : ''}<span>${open ? '▾' : '›'}</span></button>`;
  if (!open) return head;
  let year = '';
  return `${head}
    <div class="rec-months">${months
      .map((ym) => {
        const v = rf.amounts?.[ym];
        const y = ym.slice(0, 4);
        const lab = `${esc(shortMonth(ym))}${y !== year && (year = y) ? ` <small>${y}</small>` : ''}`;
        return `<label class="rec-m"><span>${lab}</span><input class="field" type="number" inputmode="decimal" min="0" step="0.01" placeholder="${esc(rf.amount || '—')}" value="${v ?? ''}" data-act="rf-month" data-v="${ym}" data-focus="rf-m-${ym}"></label>`;
      })
      .join('')}</div>
    <p class="t2 small rec-hint">${t('recAmountsHint')}</p>`;
}
on('rf-months', () => ((rf.monthsOpen = !rf.monthsOpen), refreshPages()));
onInput('rf-month', (el) => {
  rf.amounts ||= {};
  if (el.value === '') delete rf.amounts[el.dataset.v];
  else rf.amounts[el.dataset.v] = Number(el.value);
});
onChangeAct('rf-end', (el) => ((rf.end = el.value || ''), refreshPages()));
on('rec-new', () => openRecForm(null));
on('rec-edit', (d) => openRecForm((S.getSettings().recurring || []).find((r) => r.id === d.id)));
on('rf-type', (d) => ((rf.type = d.v), (rf.category = cats(d.v)[0].key), refreshPages()));
onChangeAct('rf-cat', (el) => (rf.category = el.value));
onInput('rf-amount', (el) => {
  rf.amount = el.value;
  document.querySelectorAll('[data-act=rf-month]').forEach((x) => (x.placeholder = el.value || '—'));
});
onChangeAct('rf-cur', (el) => (rf.currency = el.value));
on('rf-user', (d) => ((rf.user = d.v), refreshPages()));
on('rf-freq', (d) => ((rf.freq = d.v), refreshPages()));
onChangeAct('rf-start', (el) => el.value && ((rf.start = el.value), refreshPages()));
onInput('rf-note', (el) => (rf.note = el.value));
onInput('rf-tag', (el) => (rf.tag = el.value));
function saveRules(fn) {
  S.saveSetting('recurring', fn([...(S.getSettings().recurring || [])]));
}
on('rf-save', async () => {
  const rule = cleanRule({ ...rf, id: rf.id || uuid() });
  if (!(rule.amount > 0) && !Object.values(rule.amounts).some((v) => v > 0)) return toast(t('enterAmount'));
  saveRules((list) => (rf.id ? list.map((r) => (r.id === rf.id ? rule : r)) : [...list, rule]));
  closePage();
  const n = await runRecurring();
  toast(n ? `🔁 ${t('recurringAdded')}: ${n}` : '✓ ' + t('saved'));
});
on('rf-pause', () => {
  rf.paused = !rf.paused;
  saveRules((list) => list.map((r) => (r.id === rf.id ? { ...r, paused: rf.paused } : r)));
  refreshPages();
});
on('rf-delete', () => {
  if (!confirm(t('deleteRule'))) return;
  saveRules((list) => list.filter((r) => r.id !== rf.id));
  closePage();
});
export { toUSD };
