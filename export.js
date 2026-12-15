// Export page: Excel (.xlsx), PDF (print to PDF) and CSV for any period, person and type.
import * as S from './store.js';
import { t, getLang, catName, monthLabel } from './i18n.js';
import {
  state, data, inScope, totals, cat, catIcon, memberName, esc, money, num, today, addMonths, ymNow, daysInMonth,
  on, onChangeAct, openPage, refreshPages, seg, toast, download, orig, mainCur, uuid, nowStr,
} from './util.js';
import { importExcelFile, applyExcel } from './xlsx-import.js';

const exp = { preset: 'thisMonth', from: '', to: '', scope: 'all', type: 'all', busy: '' };

function range() {
  const ym = ymNow();
  const y = Number(ym.slice(0, 4));
  switch (exp.preset) {
    case 'thisMonth': return [`${ym}-01`, `${ym}-${daysInMonth(ym)}`];
    case 'lastMonth': {
      const p = addMonths(ym, -1);
      return [`${p}-01`, `${p}-${daysInMonth(p)}`];
    }
    case 'thisYear': return [`${y}-01-01`, `${y}-12-31`];
    case 'lastYear': return [`${y - 1}-01-01`, `${y - 1}-12-31`];
    case 'custom': return [exp.from || '0000-01-01', exp.to || '9999-12-31'];
    default: return ['0000-01-01', '9999-12-31'];
  }
}

function rows() {
  const [from, to] = range();
  return inScope(data().list, exp.scope)
    .filter((x) => x.date.slice(0, 10) >= from && x.date.slice(0, 10) <= to)
    .filter((x) => exp.type === 'all' || x.type === exp.type)
    .slice()
    .reverse(); // oldest first
}

function periodText() {
  const [from, to] = range();
  if (exp.preset === 'all') return t('allTime');
  return `${from} — ${to}`;
}
const scopeText = () => (exp.scope === 'all' ? t('together') : memberName(exp.scope));
const typeText = (ty) => (ty === 'expense' ? t('expense') : t('income'));
const fileBase = () => `family-ledger_${exp.preset === 'all' ? 'all' : range().join('_')}_${exp.scope}`;

function summary(list) {
  const byCat = {};
  const byMember = {};
  const byMonth = {};
  for (const x of list) {
    if (x.excluded) continue;
    const k = `${x.type}|${x.category}`;
    const c = (byCat[k] ||= { type: x.type, key: x.category, n: 0, usd: 0 });
    c.n++;
    c.usd += x.amountUSD;
    const m = (byMember[x.user] ||= { exp: 0, inc: 0, n: 0 });
    m.n++;
    m[x.type === 'expense' ? 'exp' : 'inc'] += x.amountUSD;
    const mo = (byMonth[x.date.slice(0, 7)] ||= { exp: 0, inc: 0 });
    mo[x.type === 'expense' ? 'exp' : 'inc'] += x.amountUSD;
  }
  return {
    tt: totals(list),
    cats: Object.values(byCat).sort((a, b) => (a.type === b.type ? b.usd - a.usd : a.type === 'expense' ? -1 : 1)),
    members: byMember,
    months: Object.entries(byMonth).sort(),
  };
}

async function shareOrDownload(name, blob) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  download(name, blob);
}

export const XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
export function loadScript(src = XLSX_URL) {
  return new Promise((res, rej) => {
    if (window.XLSX) return res();
    const s = document.createElement('script');
    s.src = src;
    s.onload = res;
    s.onerror = () => rej(new Error('Could not load Excel library (offline?)'));
    document.head.appendChild(s);
  });
}

async function exportExcel() {
  const list = rows();
  await loadScript();
  const X = window.XLSX;
  const wb = X.utils.book_new();
  const bills = [[t('date'), t('type'), t('category'), t('tagCol'), t('note'), t('member'), t('currency'), t('amount'), 'USD', t('excluded'), 'ID']];
  for (const x of list) {
    bills.push([x.date, typeText(x.type), catName(cat(x.type, x.category)), x.tag, x.note, memberName(x.user), x.currency, x.amount, x.amountUSD, x.excluded ? '✓' : '', x.id]);
  }
  const ws1 = X.utils.aoa_to_sheet(bills);
  ws1['!cols'] = [16, 9, 20, 16, 36, 10, 8, 12, 12, 8, 38].map((wch) => ({ wch }));
  ws1['!autofilter'] = { ref: `A1:K${bills.length}` };
  ws1['!freeze'] = { xSplit: 0, ySplit: 1 };

  const s = summary(list);
  const sum = [
    [t('report'), t('appName')],
    [t('range'), periodText()],
    [t('member'), scopeText()],
    [],
    [t('expense'), s.tt.exp],
    [t('income'), s.tt.inc],
    [t('balance'), s.tt.bal],
    [],
    [t('byCategory')],
    [t('type'), t('category'), t('bills_count'), 'USD', '%'],
    ...s.cats.map((c) => {
      const base = c.type === 'expense' ? s.tt.exp : s.tt.inc;
      return [typeText(c.type), catName(cat(c.type, c.key)), c.n, Math.round(c.usd * 100) / 100, base ? Math.round((c.usd / base) * 1000) / 10 : 0];
    }),
    [],
    [t('byMember')],
    [t('member'), t('expense'), t('income'), t('bills_count')],
    ...Object.entries(s.members).map(([m, v]) => [memberName(m), Math.round(v.exp * 100) / 100, Math.round(v.inc * 100) / 100, v.n]),
    [],
    [t('month'), t('expense'), t('income'), t('balance')],
    ...s.months.map(([m, v]) => [m, Math.round(v.exp * 100) / 100, Math.round(v.inc * 100) / 100, Math.round((v.inc - v.exp) * 100) / 100]),
  ];
  const ws2 = X.utils.aoa_to_sheet(sum);
  ws2['!cols'] = [18, 24, 12, 12, 8].map((wch) => ({ wch }));
  X.utils.book_append_sheet(wb, ws2, getLang() === 'zh' ? '汇总' : 'Summary');
  X.utils.book_append_sheet(wb, ws1, getLang() === 'zh' ? '账单' : 'Bills');
  const out = X.write(wb, { bookType: 'xlsx', type: 'array' });
  await shareOrDownload(`${fileBase()}.xlsx`, new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}

async function exportCSV() {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['date', 'type', 'category', 'tag', 'note', 'member', 'currency', 'amount', 'amountUSD', 'excluded'];
  const lines = rows().map((x) => [x.date, x.type, x.category, x.tag, x.note, memberName(x.user), x.currency, x.amount, x.amountUSD, x.excluded ? 1 : 0].map(q).join(','));
  await shareOrDownload(`${fileBase()}.csv`, new Blob(['﻿' + [head.join(','), ...lines].join('\n')], { type: 'text/csv' }));
}

function exportPDF() {
  const list = rows();
  const s = summary(list);
  const bar = (v, max, color) => `<span class="p-bar"><i style="width:${max ? Math.max(1, (v / max) * 100) : 0}%;background:${color}"></i></span>`;
  const maxCat = Math.max(...s.cats.map((c) => c.usd), 1);
  const root = document.createElement('div');
  root.id = 'print-root';
  root.innerHTML = `
    <div class="p-head"><img src="icons/icon-192.png" alt=""><div><h1>${t('appName')}</h1>
      <p>${t('range')}: <b>${esc(periodText())}</b> · ${t('member')}: <b>${esc(scopeText())}</b> · ${list.length} ${t('bills_count')}</p></div></div>
    <div class="p-tiles">
      <div><small>${t('expense')}</small><b>${money(s.tt.exp)}</b></div>
      <div><small>${t('income')}</small><b>${money(s.tt.inc)}</b></div>
      <div><small>${t('balance')}</small><b>${money(s.tt.bal)}</b></div>
    </div>
    <h2>${t('byCategory')}</h2>
    <table><thead><tr><th></th><th>${t('category')}</th><th>${t('bills_count')}</th><th class="r">${mainCur()}</th><th>%</th></tr></thead><tbody>
      ${s.cats
        .map((c) => {
          const base = c.type === 'expense' ? s.tt.exp : s.tt.inc;
          const k = cat(c.type, c.key);
          return `<tr><td>${esc(k.initials ? '' : k.emoji)}</td><td>${esc(catName(k))}${c.type === 'income' ? ` <em>(${t('income')})</em>` : ''}</td><td>${c.n}</td><td class="r">${num(c.usd)}</td>
          <td>${bar(c.usd, maxCat, c.type === 'expense' ? '#ea4c6d' : '#2ec27e')} ${base ? ((c.usd / base) * 100).toFixed(1) : 0}%</td></tr>`;
        })
        .join('')}
    </tbody></table>
    ${
      exp.scope === 'all'
        ? `<h2>${t('byMember')}</h2><table><thead><tr><th>${t('member')}</th><th class="r">${t('expense')}</th><th class="r">${t('income')}</th><th>${t('bills_count')}</th></tr></thead><tbody>
      ${Object.entries(s.members).map(([m, v]) => `<tr><td>${esc(S.MEMBERS[m]?.avatar || '')} ${esc(memberName(m))}</td><td class="r">${num(v.exp)}</td><td class="r">${num(v.inc)}</td><td>${v.n}</td></tr>`).join('')}
    </tbody></table>`
        : ''
    }
    ${
      s.months.length > 1
        ? `<h2>${t('month')}</h2><table><thead><tr><th>${t('month')}</th><th class="r">${t('expense')}</th><th class="r">${t('income')}</th><th class="r">${t('balance')}</th></tr></thead><tbody>
      ${s.months.map(([m, v]) => `<tr><td>${monthLabel(m)}</td><td class="r">${num(v.exp)}</td><td class="r">${num(v.inc)}</td><td class="r">${money(v.inc - v.exp)}</td></tr>`).join('')}
    </tbody></table>`
        : ''
    }
    <h2>${t('transactions')}</h2>
    <table class="p-bills"><thead><tr><th>${t('date')}</th><th>${t('category')}</th><th>${t('note')}</th><th>${t('member')}</th><th class="r">${t('original')}</th><th class="r">${mainCur()}</th></tr></thead><tbody>
      ${list
        .map((x) => {
          const k = cat(x.type, x.category);
          return `<tr class="${x.excluded ? 'p-ex' : ''}"><td>${x.date}</td><td>${esc(k.initials ? '' : k.emoji)} ${esc(catName(k))}${x.tag ? ` · ${esc(x.tag)}` : ''}</td><td>${esc(x.note)}</td>
          <td>${esc(memberName(x.user))}</td><td class="r">${x.currency !== mainCur() ? orig(x.amount, x.currency) : ''}</td>
          <td class="r ${x.type}">${x.type === 'expense' ? '-' : '+'}${num(x.amountUSD)}</td></tr>`;
        })
        .join('')}
    </tbody></table>
    <p class="p-foot">${new Date().toLocaleString()}</p>`;
  document.getElementById('print-root')?.remove();
  document.body.appendChild(root);
  document.body.classList.add('printing');
  const done = () => {
    document.body.classList.remove('printing');
    root.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 300);
}

// ---------- Excel import (preview first, then apply) ----------
let xl = null;
function xlPreview() {
  if (xl.busy) return `<p class="t2 center"><span class="spinner"></span> ${t('preparing')}</p>`;
  if (xl.error) return `<p class="error">⚠️ ${esc(xl.error)}</p>`;
  const r = xl.result;
  const changes = r.added.length + r.updated.length;
  return `<div class="card pad xl-sum">
    <div class="xl-grid">
      <div><b class="income">${r.added.length}</b><small>${t('xlNew')}</small></div>
      <div><b class="accent">${r.updated.length}</b><small>${t('xlUpdated')}</small></div>
      <div><b>${r.same}</b><small>${t('xlSame')}</small></div>
      <div><b class="muted">${r.bad.length}</b><small>${t('xlBad')}</small></div>
    </div>
    ${r.bad.length ? `<p class="t2">${r.bad.slice(0, 5).map((b) => `#${b.row}: ${esc(b.why)}`).join('<br>')}</p>` : ''}
    ${changes ? `<button class="primary wide-btn" data-act="xl-apply">${t('xlApply')} (${changes})</button>` : `<p class="t2 center">✅ ${t('xlNothing')}</p>`}
  </div>`;
}
onChangeAct('xl-file', async (el) => {
  const f = el.files[0];
  if (!f) return;
  xl = { busy: true };
  refreshPages();
  try {
    xl = { result: await importExcelFile(f) };
  } catch (e) {
    xl = { error: e.message || String(e) };
  }
  refreshPages();
});
on('xl-apply', () => {
  const { a, u } = applyExcel(xl.result);
  toast('✅ ' + t('xlDone', { a, u }));
  xl = null;
  refreshPages();
});

// ---------- page ----------
function render() {
  const list = rows();
  const tt = totals(list);
  const presets = [['thisMonth', t('thisMonth')], ['lastMonth', t('lastMonth')], ['thisYear', t('thisYear')], ['lastYear', t('lastYear')], ['all', t('allTime')], ['custom', t('custom')]];
  const me = state.me;
  return `<div class="form">
    <label class="f-label">${t('range')}</label>
    <div class="chips-wrap">${presets.map(([v, l]) => `<button class="chip ${exp.preset === v ? 'on' : ''}" data-act="exp-preset" data-v="${v}">${l}</button>`).join('')}</div>
    ${exp.preset === 'custom' ? `<div class="two"><label>${t('from')}<input type="date" value="${exp.from}" data-act="exp-from"></label><label>${t('to')}<input type="date" value="${exp.to}" data-act="exp-to"></label></div>` : ''}
    <label class="f-label">${t('member')}</label>
    ${seg('exp-scope', exp.scope, [['all', t('together')], [me, memberName(me)], [me === 'nail' ? 'wanting' : 'nail', memberName(me === 'nail' ? 'wanting' : 'nail')]], 'full')}
    <label class="f-label">${t('type')}</label>
    ${seg('exp-type', exp.type, [['all', t('allTypes')], ['expense', t('expense')], ['income', t('income')]], 'full')}
    <div class="card pad preview">
      <div class="t2">${esc(periodText())} · ${esc(scopeText())}</div>
      <b>${list.length} ${t('bills_count')}</b>
      <div class="t2">${t('expense')} ${money(tt.exp)} · ${t('income')} ${money(tt.inc)}</div>
    </div>
    ${exp.busy ? `<p class="t2 center"><span class="spinner"></span> ${exp.busy}</p>` : ''}
    <div class="export-btns">
      <button class="primary" data-act="exp-xlsx" ${list.length ? '' : 'disabled'}>📊 ${t('excel')}</button>
      <button class="primary pdf" data-act="exp-pdf" ${list.length ? '' : 'disabled'}>📄 ${t('pdf')}</button>
      <button class="secondary" data-act="exp-csv" ${list.length ? '' : 'disabled'}>${t('csv')}</button>
    </div>
    <h3 class="f-label big-label">⬆️ ${t('importExcel')}</h3>
    <p class="t2">${t('importExcelHint')}</p>
    <label class="secondary file">📂 ${t('chooseExcel')}<input type="file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" data-act="xl-file"></label>
    ${xl ? xlPreview() : ''}
  </div>`;
}

export function openExport() {
  exp.scope = state.scope;
  if (!exp.from) {
    exp.from = `${ymNow()}-01`;
    exp.to = today();
  }
  xl = null;
  openPage(() => t('excelIO'), render);
}

on('exp-preset', (d) => ((exp.preset = d.v), refreshPages()));
on('exp-scope', (d) => ((exp.scope = d.v), refreshPages()));
on('exp-type', (d) => ((exp.type = d.v), refreshPages()));
onChangeAct('exp-from', (el) => ((exp.from = el.value), refreshPages()));
onChangeAct('exp-to', (el) => ((exp.to = el.value), refreshPages()));

async function run(fn) {
  exp.busy = t('preparing');
  refreshPages();
  try {
    await fn();
  } catch (e) {
    toast('⚠️ ' + (e.message || e));
  } finally {
    exp.busy = '';
    refreshPages();
  }
}
on('exp-xlsx', () => run(exportExcel));
on('exp-csv', () => run(exportCSV));
on('exp-pdf', () => exportPDF());
