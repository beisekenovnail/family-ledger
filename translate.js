// Nail reads WanTing's Chinese notes and tags in English (her app is in English, but the AI writes
// notes from Chinese screenshots in Chinese). Only what Nail SEES changes: the bills keep her text,
// and she still sees her own words. Each text is translated once by the AI and kept on this phone.
import * as S from './store.js';
import { state, hooks, refreshPages } from './util.js';

const KEY = 'fl_tr_en';
const HAN = /\p{Script=Han}/u;
let cache = {};
try {
  cache = JSON.parse(localStorage.getItem(KEY)) || {};
} catch {}
const want = new Set();
let timer = null;
let busy = false;
let pauseUntil = 0;

// Who sees whose notes translated: Nail sees WanTing's.
const applies = (x) => S.CLOUD && state.me === 'nail' && x?.user === 'wanting';

// The text to show for a note or tag of bill x (its English translation once it is ready).
export function shown(x, text) {
  if (!text || !applies(x) || !HAN.test(text)) return text;
  const tr = cache[text];
  if (tr) return tr;
  want.add(text);
  schedule();
  return text;
}
// The English line under the original in the bill editor ('' when there is none).
export function translationOf(x, text) {
  if (!text || !applies(x) || !HAN.test(text)) return '';
  return shown(x, text) === text ? '' : cache[text];
}

function schedule() {
  if (timer || busy) return;
  timer = setTimeout(run, 600);
}
async function run() {
  timer = null;
  if (busy || !want.size || Date.now() < pauseUntil || !navigator.onLine) return;
  busy = true;
  const batch = [...want].slice(0, 60);
  try {
    const out = await S.translateTexts(batch);
    batch.forEach((t, i) => {
      if (out[i]) cache[t] = out[i];
      want.delete(t);
    });
    try {
      localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {}
    hooks.renderMain();
    refreshPages();
  } catch {
    pauseUntil = Date.now() + 60000; // no internet or the AI is busy: the originals stay, try again in a minute
  } finally {
    busy = false;
    if (want.size && Date.now() >= pauseUntil) schedule();
  }
}
