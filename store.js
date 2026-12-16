// Data layer: a local cache on the phone, synced with Supabase when it is configured.
// Without a Supabase URL the app runs in local test mode (everything stays in this browser).

const cfg = window.APP_CONFIG || {};
// ?local=1 forces local test mode (used for testing on the developer's Mac).
export const CLOUD = Boolean(cfg.supabaseUrl) && !new URLSearchParams(location.search).has('local');
// Every request gets a time limit, so a slow or dead connection fails (and is retried later)
// instead of hanging forever and blocking all other uploads.
const LIMITS = [['/functions/', 150e3], ['/storage/', 90e3], ['/auth/', 15e3]];
function timedFetch(input, init = {}) {
  const url = String(input?.url || input);
  const ms = (LIMITS.find(([p]) => url.includes(p)) || [0, 30e3])[1];
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(new DOMException('The connection is too slow (timeout)', 'TimeoutError')), ms);
  const outer = init.signal;
  if (outer) {
    if (outer.aborted) ctl.abort(outer.reason);
    else outer.addEventListener('abort', () => ctl.abort(outer.reason), { once: true });
  }
  return fetch(input, { ...init, signal: ctl.signal }).finally(() => clearTimeout(timer));
}
const sb = CLOUD
  ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fl_auth' },
      global: { fetch: timedFetch },
    })
  : null;

// A failed request because of the connection (retry later) vs. a real error from the server.
export const isNetErr = (e) =>
  !navigator.onLine ||
  /fetch|network|load failed|timeout|abort|connection|offline/i.test(`${e?.name} ${e?.message} ${e?.details}`) ||
  [0, 408, 425, 429, 500, 502, 503, 504].includes(Number(e?.status));

export const MEMBERS = {
  nail: { id: 'nail', name: 'Nail', avatar: '🧑🏻‍🦱', color: '#4a8af4', bg: '#dcebff' },
  wanting: { id: 'wanting', name: 'WanTing', avatar: '👩🏻', color: '#f2709c', bg: '#ffe0eb' },
};


const P = CLOUD ? 'fl_' : 'fl_local_';
const K = { tx: P + 'tx', since: P + 'since', queue: P + 'queue', settings: P + 'settings', session: P + 'session', psettings: P + 'pending_settings' };
const emailOf = (m) => `${m}@${cfg.emailDomain}`;
const memberOfEmail = (e) => (e || '').split('@')[0];

let txs = new Map();
let settings = { tags: {} };
let queue = readJSON(K.queue, []);
// settings (budgets, goals, trips…) changed on this phone and not yet on the server
let pendingSettings = readJSON(K.psettings, {});
// online: the phone has a network; netFail: the last try failed because of the connection (slow / no internet)
let status = { online: navigator.onLine, netFail: false, sending: false, syncing: false, lastSync: localStorage.getItem('fl_last_sync') || '', error: '' };
const listeners = new Set();

function readJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('storage full', e);
  }
}

export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const syncedListeners = new Set();
// Called after the bills are up to date with the cloud (or loaded, in local mode).
export const onSynced = (fn) => syncedListeners.add(fn);
const emitSynced = () => syncedListeners.forEach((fn) => fn());
const emit = () => listeners.forEach((fn) => fn());
const hasPending = () => queue.length > 0 || Object.keys(pendingSettings).length > 0;
export const getStatus = () => ({ ...status, pending: queue.length, pendingSettings: Object.keys(pendingSettings).length, cloud: CLOUD });
// Bills saved on this phone that the server does not have yet (shown with ⏳).
export const isPending = (id) => queue.some((q) => q.id === id);
export const getSettings = () => settings;

export function all() {
  return [...txs.values()].filter((x) => !x.deleted);
}
// Money one of them gives the other ("to baby wife" / "To baby husband"). The other often spends
// that same money and records her or his own purchases too (e.g. WanTing paying with Nail's Halyk
// card), so the family total can count it twice.
export const SPOUSE_CATS = ['to baby wife', 'To baby husband', 'From husband', 'From wife'];
// Another bill that may be the same money counted twice. Returns the closest one, or null:
// - money between the two of them ("to baby wife/husband", "From husband/wife") and the other
//   person's own bill of the same kind a few days apart (within 3 days, amounts within 3%);
// - the other person recorded the same amount that day or the next (a shared purchase recorded
//   by both): the same amount in the same currency, or in the same category in another currency;
// - the same person already has the same amount in the same currency on the same day.
export const pairKey = (a, b) => [a, b].sort().join('|');
// Every pair of look-alike bills in the ledger (newest first), for the review page.
const dayCache = new WeakMap();
const dayOf = (x) => {
  let v = dayCache.get(x);
  if (v === undefined) dayCache.set(x, (v = Math.round(Date.parse(x.date.slice(0, 10)) / 864e5)));
  return v;
};
export function lookAlikePairs() {
  const list = all();
  const byDay = new Map();
  for (const x of list) {
    const d = dayOf(x);
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d).push(x);
  }
  const seen = new Set();
  const out = [];
  for (const b of list) {
    if (b.excluded) continue;
    const d = dayOf(b);
    const near = [];
    for (let k = d - 3; k <= d + 3; k++) if (byDay.has(k)) near.push(...byDay.get(k));
    const x = familyTwin(b, near);
    if (!x) continue;
    const k = pairKey(b.id, x.id);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(b.date <= x.date ? [b, x] : [x, b]);
  }
  return out.sort((p, q) => q[1].date.localeCompare(p[1].date));
}
// "These are different bills": remembered for both phones.
export function markPairDifferent(a, b) {
  const list = [...new Set([...(settings.dupReviewed || []), pairKey(a, b)])];
  return saveSetting('dupReviewed', list);
}
export function familyTwin(b, pool = all()) {
  if (!(b.amountUSD > 0) || !b.date) return null;
  const day = Math.round(Date.parse(b.date.slice(0, 10)) / 864e5);
  const mine = SPOUSE_CATS.includes(b.category);
  const exact = (x) => x.currency === b.currency && Math.abs(x.amount - b.amount) < 0.005;
  const near = (x, pct) => (x.currency === b.currency ? Math.abs(x.amount - b.amount) : Math.abs(x.amountUSD - b.amountUSD) / b.amountUSD * b.amount) <= b.amount * pct + 0.005;
  let best = null;
  const ok = new Set(settings.dupReviewed || []); // pairs they marked "different"
  for (const x of pool) {
    if (x.id === b.id || x.type !== b.type || x.excluded || ok.has(pairKey(b.id, x.id))) continue;
    const days = Math.abs(dayOf(x) - day);
    if (days > 3) continue;
    const other = x.user !== b.user;
    const hit = !other
      ? days === 0 && exact(x)
      : mine !== SPOUSE_CATS.includes(x.category)
        ? near(x, 0.03)
        : days <= 1 && b.amountUSD >= 3 && (exact(x) || (x.currency !== b.currency && x.category === b.category && b.amountUSD >= 20 && near(x, 0.01)));
    if (hit && (!best || days < best.days)) best = { bill: x, days };
  }
  return best && best.bill;
}

// Recently deleted bills (nothing is ever erased for good; they can be restored).
export function trash() {
  return [...txs.values()].filter((x) => x.deleted).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}
export function restore(id) {
  const tx = txs.get(id);
  if (tx) save({ ...tx, deleted: false });
}
export const get = (id) => txs.get(id);

// ---------- Auth ----------

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function currentMember() {
  if (CLOUD) {
    const { data, error } = await sb.auth.getSession();
    let email = data.session?.user?.email;
    // A slow or missing connection when the app opens can make the token refresh fail.
    // The saved sign-in is still there (Supabase keeps it), so stay signed in and refresh later.
    // Only for a network failure: a rejected token (status 400/401) really means signed out.
    if (!email && error && (error.name === 'AuthRetryableFetchError' || !error.status)) {
      try {
        email = JSON.parse(localStorage.getItem('fl_auth') || 'null')?.user?.email;
      } catch {}
    }
    const m = memberOfEmail(email);
    return MEMBERS[m] ? m : null;
  }
  const m = localStorage.getItem(K.session);
  return MEMBERS[m] ? m : null;
}

export async function signIn(member, password) {
  if (CLOUD) {
    const { error } = await sb.auth.signInWithPassword({ email: emailOf(member), password });
    if (error) throw error;
    return;
  }
  const saved = localStorage.getItem('fl_pw_' + member);
  if (!saved) throw new Error('no-account');
  const [salt, hash] = saved.split(':');
  if ((await sha256(salt + password)) !== hash) throw new Error('wrong');
  localStorage.setItem(K.session, member);
}

export async function signUp(member, password) {
  if (CLOUD) {
    const { data, error } = await sb.auth.signUp({ email: emailOf(member), password });
    if (error) throw error;
    if (!data.session) {
      // Email confirmation is on in Supabase, or the login already exists.
      await signIn(member, password);
    }
    return;
  }
  if (localStorage.getItem('fl_pw_' + member)) throw new Error('exists');
  await setLocalPassword(member, password);
  localStorage.setItem(K.session, member);
}

async function setLocalPassword(member, password) {
  const salt = crypto.getRandomValues(new Uint32Array(4)).join('-');
  localStorage.setItem('fl_pw_' + member, `${salt}:${await sha256(salt + password)}`);
}

export async function changePassword(member, password) {
  if (CLOUD) {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw error;
    return;
  }
  await setLocalPassword(member, password);
}

export async function signOut() {
  // 'local': sign out only this phone. The default ('global') would also sign this person out on every other device.
  if (CLOUD) await sb.auth.signOut({ scope: 'local' });
  localStorage.removeItem(K.session);
}

// ---------- Mapping ----------

function fromDb(r) {
  return {
    id: r.id,
    type: r.type,
    date: String(r.occurred_at).slice(0, 16).replace('T', ' '),
    category: r.category,
    tag: r.tag || '',
    currency: r.currency,
    amount: Number(r.amount),
    amountUSD: Number(r.amount_usd),
    user: r.member,
    note: r.note || '',
    excluded: !!r.excluded,
    reimbursed: !!r.reimbursed,
    receipts: r.receipts || [],
    trip: r.trip || '',
    deleted: !!r.deleted,
    updatedAt: r.updated_at,
  };
}

function toDb(x) {
  return {
    id: x.id,
    type: x.type,
    occurred_at: x.date.replace(' ', 'T') + ':00',
    category: x.category,
    tag: x.tag || '',
    currency: x.currency,
    amount: x.amount,
    amount_usd: x.amountUSD,
    member: x.user,
    note: x.note || '',
    excluded: !!x.excluded,
    reimbursed: !!x.reimbursed,
    receipts: (x.receipts || []).filter((p) => !p.startsWith('data:') && !isPendingPhoto(p)),
    trip: x.trip || '',
    deleted: !!x.deleted,
  };
}

// ---------- Loading & sync ----------

function persist() {
  writeJSON(K.tx, [...txs.values()]);
}

export async function init() {
  settings = { tags: {}, ...readJSON(K.settings, {}) };
  const cached = readJSON(K.tx, null);
  if (cached) {
    txs = new Map(cached.map((x) => [x.id, x]));
  } else if (!CLOUD) {
    // Local test mode: start from the converted spreadsheet if it is next to the app.
    try {
      const res = await fetch('../data/seed.json');
      if (res.ok) {
        const seed = await res.json();
        txs = new Map(seed.transactions.map((x) => [x.id, x]));
        persist();
      }
    } catch {}
  }
  emit();
}

export async function startSync() {
  if (!CLOUD) return emitSynced();
  window.addEventListener('online', () => {
    status.online = true;
    retryStep = 0;
    emit();
    flush().then(pull);
  });
  window.addEventListener('offline', () => {
    status.online = false;
    emit();
  });
  cleanupPhotos();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') flush().then(pull);
  });
  sb.channel('family-ledger')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (p) => {
      if (p.new && p.new.id) applyRemote([p.new]);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => pullSettings())
    .subscribe();
  await flush();
  await pull();
}

function applyRemote(rows) {
  const waiting = new Set(queue.map((q) => q.id));
  for (const r of rows) {
    if (waiting.has(r.id)) continue; // our own unsent edit wins
    txs.set(r.id, fromDb(r));
  }
  persist();
  emit();
}

export async function pull() {
  if (!CLOUD || status.syncing) return;
  status.syncing = true;
  emit();
  try {
    const since = localStorage.getItem(K.since) || '1970-01-01T00:00:00Z';
    let newest = since;
    const page = 1000;
    for (let from = 0; ; from += page) {
      const { data, error } = await sb
        .from('transactions')
        .select('*')
        .gte('updated_at', since)
        .order('updated_at', { ascending: true })
        .order('id', { ascending: true })
        .range(from, from + page - 1);
      if (error) throw error;
      if (data.length) {
        applyRemote(data);
        newest = data[data.length - 1].updated_at;
      }
      if (data.length < page) break;
    }
    localStorage.setItem(K.since, newest);
    await pullSettings();
    status.lastSync = new Date().toISOString();
    localStorage.setItem('fl_last_sync', status.lastSync);
    status.error = '';
    emitSynced();
    status.netFail = false;
  } catch (e) {
    if (isNetErr(e)) status.netFail = true;
    else status.error = e.message || String(e);
  } finally {
    status.syncing = false;
    emit();
  }
}

async function pullSettings() {
  const { data, error } = await sb.from('settings').select('*');
  if (error || !data) return;
  // a setting changed here and not uploaded yet keeps the local value
  for (const row of data) if (!(row.key in pendingSettings)) settings[row.key] = row.value;
  writeJSON(K.settings, settings);
  emit();
}

let flushing = false;
let retryTimer = 0;
let retryStep = 0;
const RETRY_SECONDS = [3, 10, 30, 60, 120];
function scheduleRetry() {
  clearTimeout(retryTimer);
  if (!hasPending()) return (retryStep = 0);
  const sec = RETRY_SECONDS[Math.min(retryStep++, RETRY_SECONDS.length - 1)];
  retryTimer = setTimeout(() => flush(), sec * 1000);
}

// Swap a photo's local reference for its uploaded name everywhere (the bill may have been edited meanwhile).
function replacePhotoRef(ref, name) {
  // name = null drops a photo that is no longer on the phone
  const fix = (x) => (x.receipts?.includes(ref) ? { ...x, receipts: x.receipts.map((r) => (r === ref ? name : r)).filter(Boolean) } : x);
  queue = queue.map(fix);
  for (const [id, x] of txs) if (x.receipts?.includes(ref)) txs.set(id, fix(x));
  persist();
  writeJSON(K.queue, queue);
}
const hasPendingPhoto = (x) => (x.receipts || []).some(isPendingPhoto);

// Upload everything saved on this phone: photos first, then bills, then settings.
// Nothing is removed from the waiting list until the server has it; on a connection problem it
// is retried automatically (3 s, 10 s, 30 s, 1 min, 2 min…) and whenever the internet comes back.
export async function flush() {
  if (!CLOUD || flushing) return;
  if (!hasPending()) {
    status.netFail = false;
    return;
  }
  if (!navigator.onLine) {
    status.online = false;
    emit();
    return scheduleRetry();
  }
  flushing = true;
  status.sending = true;
  emit();
  let failed = null;
  try {
    // 1. photos added without internet
    for (const ref of [...new Set(queue.flatMap((q) => (q.receipts || []).filter(isPendingPhoto)))]) {
      const name = ref.slice(PENDING.length);
      const blob = await photoGet(name).catch(() => null);
      if (!blob) {
        replacePhotoRef(ref, null);
        continue;
      }
      const { error } = await sb.storage.from('receipts').upload(name, blob, { contentType: 'image/jpeg', upsert: true });
      if (error) {
        failed = error;
        break; // the bills still go up below; their photos follow on the next try
      }
      replacePhotoRef(ref, name);
      photoDel(name).catch(() => {});
    }
    // 2. bills. A bill leaves the list only if it is still the version that was sent
    //    (an edit made during the upload stays and is sent next).
    const toSend = [...queue];
    for (let i = 0; i < toSend.length; i += 200) {
      const batch = toSend.slice(i, i + 200);
      const { error } = await sb.from('transactions').upsert(batch.map(toDb));
      if (error) throw error;
      const done = new Set(batch.filter((q) => !hasPendingPhoto(q)));
      queue = queue.filter((q) => !done.has(q));
      writeJSON(K.queue, queue);
      emit();
    }
    // 3. settings
    for (const [key, value] of Object.entries(pendingSettings)) {
      const { error } = await sb.from('settings').upsert({ key, value });
      if (error) throw error;
      if (pendingSettings[key] === value) delete pendingSettings[key];
      writeJSON(K.psettings, pendingSettings);
    }
    if (failed) throw failed;
    status.error = '';
    status.netFail = false;
    status.online = true;
    retryStep = 0;
  } catch (e) {
    if (isNetErr(e)) status.netFail = true;
    else {
      status.error = e.message || String(e);
      if (e.status === 401 || /jwt/i.test(e.message || '')) verifySession();
    }
  } finally {
    flushing = false;
    status.sending = false;
    if (hasPending()) scheduleRetry();
    emit();
  }
}

// ---------- Writes ----------

export function save(tx) {
  tx = { ...tx, updatedAt: new Date().toISOString() };
  txs.set(tx.id, tx);
  persist();
  if (CLOUD) {
    queue = queue.filter((q) => q.id !== tx.id).concat([tx]);
    writeJSON(K.queue, queue);
    flush();
  }
  emit();
}

// Save many bills at once (Excel import): one write, one upload batch.
export function saveMany(list) {
  const now = new Date().toISOString();
  const ids = new Set();
  for (const x of list) {
    const tx = { ...x, updatedAt: now };
    txs.set(tx.id, tx);
    ids.add(tx.id);
  }
  persist();
  if (CLOUD) {
    queue = queue.filter((q) => !ids.has(q.id)).concat(list.map((x) => txs.get(x.id)));
    writeJSON(K.queue, queue);
    flush();
  }
  emit();
}

// Soft delete only: the bill moves to "Recently deleted" and can be restored.
export function remove(id) {
  const tx = txs.get(id);
  if (tx) save({ ...tx, deleted: true });
}

export async function saveSetting(key, value) {
  settings[key] = value;
  writeJSON(K.settings, settings);
  if (CLOUD) {
    pendingSettings[key] = value;
    writeJSON(K.psettings, pendingSettings);
    flush();
  }
  emit();
}

// ---------- Receipts ----------

// A photo is first kept on the phone (IndexedDB, not limited like localStorage) and referenced as
// "pending:<name>"; flush() uploads it and swaps in the real name. So photos work without internet.
const PENDING = 'pending:';
export const isPendingPhoto = (p) => typeof p === 'string' && p.startsWith(PENDING);
let dbp = null;
const idb = () =>
  (dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('fl_photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
async function idbDo(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction('p', mode);
    const req = fn(tx.objectStore('p'));
    tx.oncomplete = () => res(req?.result);
    tx.onerror = () => rej(tx.error);
  });
}
const photoPut = (k, blob) => idbDo('readwrite', (st) => st.put(blob, k));
const photoGet = (k) => idbDo('readonly', (st) => st.get(k));
const photoDel = (k) => idbDo('readwrite', (st) => st.delete(k));
// photos attached in an editor that was closed without saving
async function cleanupPhotos() {
  try {
    const keys = await idbDo('readonly', (st) => st.getAllKeys());
    const used = new Set([...txs.values()].flatMap((x) => (x.receipts || []).filter(isPendingPhoto).map((r) => r.slice(PENDING.length))));
    const dayAgo = Date.now() - 864e5;
    for (const k of keys || []) if (!used.has(k) && Number(String(k).split('/').pop().split('.')[0]) < dayAgo) photoDel(k);
  } catch {}
}

const urlCache = new Map();
export async function receiptUrl(path) {
  if (path.startsWith('data:')) return path;
  if (isPendingPhoto(path)) {
    const hit = urlCache.get(path);
    if (hit) return hit.url;
    const blob = await photoGet(path.slice(PENDING.length));
    if (!blob) throw new Error('photo not found');
    const url = URL.createObjectURL(blob);
    urlCache.set(path, { url, exp: Infinity });
    return url;
  }
  if (!CLOUD) return '../data/receipts/' + path;
  const hit = urlCache.get(path);
  if (hit && hit.exp > Date.now()) return hit.url;
  const { data, error } = await sb.storage.from('receipts').createSignedUrl(path, 3600);
  if (error) throw error;
  urlCache.set(path, { url: data.signedUrl, exp: Date.now() + 3500e3 });
  return data.signedUrl;
}

export async function compressImage(file, max = 1400) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.75));
}

export async function uploadReceipt(blob, name) {
  if (!CLOUD) {
    return new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(blob);
    });
  }
  // kept on the phone first; uploaded with the bill (works without internet, never blocks saving)
  await photoPut(name, blob);
  return PENDING + name;
}

// ---------- Import / export ----------

export async function importData(json, images, progress) {
  const list = (json.transactions || []).filter((x) => x.id && x.type && x.date);
  if (CLOUD) {
    for (let i = 0; i < images.length; i++) {
      progress(`📷 ${i + 1}/${images.length}`);
      const f = images[i];
      const { error } = await sb.storage.from('receipts').upload(f.name, f, { contentType: f.type || 'image/jpeg', upsert: true });
      if (error) throw error;
    }
    for (let i = 0; i < list.length; i += 500) {
      progress(`🧾 ${Math.min(i + 500, list.length)}/${list.length}`);
      const { error } = await sb.from('transactions').upsert(list.slice(i, i + 500).map(toDb));
      if (error) throw error;
    }
    localStorage.removeItem(K.since);
    await pull();
  } else {
    for (const x of list) txs.set(x.id, x);
    persist();
    emit();
  }
  return list.length;
}

export function exportJSON() {
  const list = all().map(({ deleted, ...x }) => x);
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), transactions: list }, null, 1);
}

// ---------- AI assistant ----------
// The server function only reads the text/screenshots and returns *suggested* new bills.
// It has no access to the database, so it cannot change or delete anything.
// The server can end a sign-in (password changed, signed out everywhere). Then the saved one is useless:
// clear it on this phone and show the sign-in screen instead of failing quietly.
let sessionLost = () => {};
export const onSessionLost = (fn) => (sessionLost = fn);
export async function verifySession() {
  if (!CLOUD || !navigator.onLine) return true;
  const { error } = await sb.auth.getUser();
  // status 0 / no status = network problem: keep the sign-in
  // A sign-in the server no longer has comes back as AuthSessionMissingError (400) or 401/403.
  if (error && (error.name === 'AuthSessionMissingError' || [401, 403].includes(error.status))) {
    await sb.auth.signOut({ scope: 'local' }).catch(() => {});
    sessionLost();
    return false;
  }
  return true;
}

// English translations of short texts (for translate.js). At most 45 s; throws when it fails.
export async function translateTexts(texts) {
  if (!CLOUD || !navigator.onLine) throw new Error('offline');
  const call = sb.functions.invoke('ai-parse', { body: { mode: 'translate', texts } });
  const { data, error } = await Promise.race([call, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 45000))]);
  if (error) throw error;
  if (!Array.isArray(data?.translations) || data.translations.length !== texts.length) throw new Error(data?.error || 'bad answer');
  return data.translations;
}

export async function askAI(payload) {
  // Local test mode: a test page may provide window.__mockAI; otherwise AI needs the cloud.
  if (!CLOUD) {
    if (window.__mockAI) return window.__mockAI(payload);
    throw new Error('AI needs cloud mode');
  }
  if (!navigator.onLine) throw Object.assign(new Error('offline'), { code: 'offline' });
  let data, error;
  for (let attempt = 0; attempt < 2; attempt++) {
    const t0 = Date.now();
    ({ data, error } = await sb.functions.invoke('ai-parse', { body: payload }));
    // A request that broke at once without any answer (a short network hiccup, a tab waking up)
    // is quietly tried once more; a slow one is not (it may still be running on the server).
    if (!(error && !error.context?.status && navigator.onLine && Date.now() - t0 < 8000)) break;
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (error && !error.context?.status) {
    // no answer from the server at all: the connection dropped or was too slow
    const slow = /timeout/i.test(`${error.context?.name} ${error.context?.message} ${error.message}`);
    throw Object.assign(new Error(slow ? 'timeout' : 'offline'), { code: slow ? 'timeout' : 'offline' });
  }
  // the service gave up (too long or overloaded): a plain "try again", not an error dump
  const st = error?.context?.status;
  if ([502, 503, 504, 529, 546].includes(st)) throw Object.assign(new Error('busy'), { code: st === 546 || st === 504 ? 'long' : 'busy' });
  if (st === 429) throw Object.assign(new Error('busy'), { code: 'busy' });
  if (error) {
    let msg = error.message;
    try {
      msg = (await error.context.json()).error || msg;
    } catch {}
    if (error.context?.status === 401 && !(await verifySession())) msg = '';
    throw new Error(msg);
  }
  return data;
}
