// Excel import that never duplicates and never deletes.
// - Row with an ID that exists  -> that bill is updated if something changed.
// - Row without an ID (or unknown ID) -> matched by date + amount + currency + category + type;
//   if such a bill exists it is updated, otherwise a new bill is added.
// - Bills that are not in the file are left alone.
import * as S from './store.js';
import { toUSD } from './rates.js';
import { cats, uuid } from './util.js';
import { loadScript } from './export.js';

const HEADERS = {
  id: ['id'],
  date: ['date', '日期', '时间', 'дата', 'күні'],
  type: ['type', '类型', '收支', 'тип', 'түрі'],
  category: ['category', '类别', '分类', 'категория', 'санат'],
  tag: ['tag', '标签', 'тег'],
  note: ['note', '备注', 'заметка', 'ескертпе'],
  user: ['person', 'member', '成员', '记账人', 'кто', 'кім'],
  currency: ['currency', '货币', '币种', 'валюта'],
  amount: ['amount', '金额', 'сумма', 'сома'],
  usd: ['usd', '默认币种金额'],
  excluded: ['excluded', 'not counted', '不计入', 'не учитыва', 'есептелмейді'],
};
const EXPENSE_WORDS = ['expense', '支出', 'расход', 'шығыс'];
const INCOME_WORDS = ['income', '收入', 'доход', 'кіріс'];

function mapHeaders(row) {
  const idx = {};
  row.forEach((h, i) => {
    const s = String(h ?? '').trim().toLowerCase();
    if (!s) return;
    for (const [field, words] of Object.entries(HEADERS)) {
      if (idx[field] !== undefined) continue;
      // "USD" must match exactly so "Amount" isn't taken for it
      if (field === 'usd' ? words.includes(s) : field === 'id' ? s === 'id' || s.startsWith('id ') : words.some((w) => s.includes(w))) {
        idx[field] = i;
        break;
      }
    }
  });
  return idx;
}

const pad = (n) => String(n).padStart(2, '0');
function parseDate(v) {
  if (v instanceof Date && !isNaN(v)) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())} ${pad(v.getHours())}:${pad(v.getMinutes())}`;
  const s = String(v ?? '').trim().replace(/\//g, '-').replace('T', ' ');
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  return `${m[1]}-${pad(m[2])}-${pad(m[3])} ${pad(m[4] ?? 12)}:${m[5] ?? '00'}`;
}
const parseNum = (v) => {
  if (typeof v === 'number') return v;
  const n = parseFloat(String(v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

function findCategory(type, name) {
  const s = String(name ?? '').trim();
  if (!s) return null;
  const low = s.toLowerCase();
  const list = cats(type, { all: true });
  const hit = list.find((c) => [c.key, c.en, c.zh, c.ru, c.kk].some((n) => n && n.toLowerCase() === low));
  return hit ? hit.key : s; // unknown names are kept as they are
}

function findMember(v) {
  const s = String(v ?? '').toLowerCase();
  for (const m of Object.values(S.MEMBERS)) if (s.includes(m.id) || s.includes(m.name.toLowerCase())) return m.id;
  return null;
}

const fp = (x) => `${x.type}|${x.date}|${x.currency}|${Number(x.amount).toFixed(2)}|${x.category}`;
const FIELDS = ['type', 'date', 'category', 'tag', 'note', 'user', 'currency', 'amount', 'amountUSD', 'excluded'];
const same = (a, b) => FIELDS.every((f) => (f === 'amount' || f === 'amountUSD' ? Math.abs((a[f] || 0) - (b[f] || 0)) < 0.005 : (a[f] ?? '') === (b[f] ?? '')));

export async function importExcelFile(file) {
  await loadScript();
  const X = window.XLSX;
  const wb = X.read(await file.arrayBuffer(), { cellDates: true });
  // Use the sheet that has a date + amount header (the "Bills" sheet of our export).
  let rows = null, idx = null;
  for (const name of wb.SheetNames) {
    const r = X.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: '' });
    for (let h = 0; h < Math.min(5, r.length); h++) {
      const m = mapHeaders(r[h]);
      if (m.date !== undefined && m.amount !== undefined) {
        rows = r.slice(h + 1).map((cells, i) => ({ cells, row: h + i + 2 }));
        idx = m;
        break;
      }
    }
    if (rows) break;
  }
  if (!rows) throw new Error('No sheet with Date and Amount columns was found.');

  const existing = S.all();
  const byId = new Map(existing.map((x) => [x.id, x]));
  const byFp = new Map(existing.map((x) => [fp(x), x]));
  const seenIds = new Set();
  const result = { added: [], updated: [], same: 0, bad: [] };
  const me = S.MEMBERS[Object.keys(S.MEMBERS)[0]].id;

  for (const { cells, row } of rows) {
    const get = (f) => (idx[f] === undefined ? '' : cells[idx[f]]);
    if (cells.every((c) => c === '' || c == null)) continue;
    const date = parseDate(get('date'));
    const amount = Math.round(parseNum(get('amount')) * 100) / 100;
    if (!date) { result.bad.push({ row, why: 'date' }); continue; }
    if (!Number.isFinite(amount) || amount < 0) { result.bad.push({ row, why: 'amount' }); continue; }
    const typeS = String(get('type')).toLowerCase();
    const type = INCOME_WORDS.some((w) => typeS.includes(w)) ? 'income' : 'expense';
    const currency = (String(get('currency')).trim().toUpperCase() || 'USD').slice(0, 3);
    const category = findCategory(type, get('category')) || cats(type)[0].key;
    let id = String(get('id') || '').trim();
    if (id && seenIds.has(id)) id = ''; // a copied row with the same ID is a new bill
    if (id) seenIds.add(id);
    const old = (id && byId.get(id)) || byFp.get(fp({ type, date, currency, amount, category }));
    const usdCell = parseNum(get('usd'));
    let amountUSD;
    if (currency === 'USD') amountUSD = amount;
    else if (old && old.currency === currency && Math.abs(old.amount - amount) < 0.005) {
      amountUSD = Number.isFinite(usdCell) && Math.abs(usdCell - old.amountUSD) >= 0.005 ? usdCell : old.amountUSD;
    } else {
      amountUSD = Number.isFinite(usdCell) && !old ? usdCell : toUSD(amount, currency);
    }
    const exS = String(get('excluded')).trim().toLowerCase();
    const tx = {
      ...(old || { reimbursed: false, receipts: [] }),
      id: old?.id || (id && /^[0-9a-f-]{36}$/i.test(id) ? id : uuid()),
      type, date, category, currency, amount, amountUSD: Math.round(amountUSD * 100) / 100,
      tag: String(get('tag') ?? '').trim(),
      note: String(get('note') ?? '').trim(),
      user: findMember(get('user')) || old?.user || me,
      excluded: Boolean(exS && !['no', 'false', '0', 'нет', '否'].includes(exS)),
    };
    if (idx.tag === undefined) tx.tag = old?.tag || '';
    if (idx.note === undefined) tx.note = old?.note || '';
    if (idx.excluded === undefined) tx.excluded = old?.excluded || false;
    if (!old) result.added.push(tx);
    else if (same(old, tx)) result.same++;
    else result.updated.push(tx);
    byFp.set(fp(tx), tx); // the same row twice in one file is added only once
  }
  return result;
}

export function applyExcel(result) {
  S.saveMany([...result.added, ...result.updated]);
  return { a: result.added.length, u: result.updated.length };
}
