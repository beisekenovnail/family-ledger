// Optional 4-digit passcode for this phone. Locks on open and after 1 minute in the background.
import { t } from './i18n.js';
import { getPrefs, setPref, $ } from './util.js';

const LOCK_AFTER_MS = 60e3;
let hiddenAt = 0;
let entered = '';
let onForgot = () => {};

async function hash(pin) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fl-pin:' + pin));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const pinEnabled = () => Boolean(getPrefs().pinHash);
export async function setPin(pin) {
  setPref('pinHash', await hash(pin));
}
export function clearPin() {
  setPref('pinHash', '');
}

function draw(error = '') {
  const el = $('#lock');
  if (!el) return;
  el.innerHTML = `<div class="lock-box">
    <img src="icons/icon-192.png" alt="" class="lock-icon">
    <p>${t('enterPin')}</p>
    <div class="pin-dots ${error ? 'shake' : ''}">${[0, 1, 2, 3].map((i) => `<i class="${i < entered.length ? 'on' : ''}"></i>`).join('')}</div>
    <p class="error">${error}</p>
    <div class="pin-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
      .map((k) => (k ? `<button data-pin="${k}">${k}</button>` : '<span></span>'))
      .join('')}</div>
    <button class="link" data-pin="forgot">${t('forgotPin')}</button>
  </div>`;
}

export function lockNow() {
  if (!pinEnabled() || $('#lock')) return;
  entered = '';
  const el = document.createElement('div');
  el.id = 'lock';
  document.body.appendChild(el);
  draw();
}

export function initLock(forgot) {
  onForgot = forgot;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) lockNow();
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pin]');
    if (!b || !$('#lock')) return;
    const k = b.dataset.pin;
    if (k === 'forgot') {
      clearPin();
      $('#lock')?.remove();
      onForgot();
      return;
    }
    if (k === '⌫') entered = entered.slice(0, -1);
    else if (entered.length < 4) entered += k;
    draw();
    if (entered.length === 4) {
      if ((await hash(entered)) === getPrefs().pinHash) $('#lock')?.remove();
      else {
        entered = '';
        draw(t('wrongPin'));
      }
    }
  });
  lockNow();
}
