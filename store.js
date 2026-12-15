// Data layer: a local cache on the phone, synced with Supabase when it is configured.
// Without a Supabase URL the app runs in local test mode (everything stays in this browser).

const cfg = window.APP_CONFIG || {};
// ?local=1 forces local test mode (used for testing on the developer's Mac).
export const CLOUD = Boolean(cfg.supabaseUrl) && !new URLSearchParams(location.search).has('local');
const sb = CLOUD
  ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fl_auth' },
    })
  : null;

export const MEMBERS = {
  nail: { id: 'nail', name: 'Nail', avatar: '🧑🏻‍🦱', color: '#4a8af4', bg: '#dcebff' },
  wanting: { id: 'wanting', name: 'WanTing', avatar: '👩🏻', color: '#f2709c', bg: '#ffe0eb' },
};


const P = CLOUD ? 'fl_' : 'fl_local_';
const K = { tx: P + 'tx', since: P + 'since', queue: P + 'queue', settings: P + 'settings', session: P + 'session' };
const emailOf = (m) => `${m}@${cfg.emailDomain}`;
const memberOfEmail = (e) => (e || '').split('@')[0];

let txs = new Map();
let settings = { tags: {} };
let queue = readJSON(K.queue, []);
let status = { online: navigator.onLine, syncing: false, lastSync: localStorage.getItem('fl_last_sync') || '', error: '' };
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
export const getStatus = () => ({ ...status, pending: queue.length, cloud: CLOUD });
export const getSettings = () => settings;

export function all() {
  return [...txs.values()].filter((x) => !x.deleted);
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
    receipts: (x.receipts || []).filter((p) => !p.startsWith('data:')),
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
    emit();
    flush().then(pull);
  });
  window.addEventListener('offline', () => {
    status.online = false;
    emit();
  });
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
  } catch (e) {
    status.error = e.message || String(e);
  } finally {
    status.syncing = false;
    emit();
  }
}

async function pullSettings() {
  const { data, error } = await sb.from('settings').select('*');
  if (error || !data) return;
  for (const row of data) settings[row.key] = row.value;
  writeJSON(K.settings, settings);
  emit();
}

let flushing = false;
export async function flush() {
  if (!CLOUD || flushing || !navigator.onLine || !queue.length) return;
  flushing = true;
  try {
    while (queue.length) {
      const batch = queue.slice(0, 200);
      const { error } = await sb.from('transactions').upsert(batch.map(toDb));
      if (error) {
        status.error = error.message;
        break;
      }
      queue = queue.slice(batch.length);
      writeJSON(K.queue, queue);
    }
  } finally {
    flushing = false;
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
  emit();
  if (CLOUD) await sb.from('settings').upsert({ key, value });
}

// ---------- Receipts ----------

const urlCache = new Map();
export async function receiptUrl(path) {
  if (path.startsWith('data:')) return path;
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
  const { error } = await sb.storage.from('receipts').upload(name, blob, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;
  return name;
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

export async function askAI(payload) {
  // Local test mode: a test page may provide window.__mockAI; otherwise AI needs the cloud.
  if (!CLOUD) {
    if (window.__mockAI) return window.__mockAI(payload);
    throw new Error('AI needs cloud mode');
  }
  const { data, error } = await sb.functions.invoke('ai-parse', { body: payload });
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
