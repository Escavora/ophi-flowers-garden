// Tombol: tampil, sembunyi, dan label.
import { AWAKE } from './config.js';
import { $ } from './utils.js';
import { state } from './state.js';

export function updateUI() {
  $('bTukar').classList.toggle('muncul', state.show > AWAKE - 1 && state.moon === state.moonTo);
  $('emas').classList.toggle('muncul', state.show > AWAKE + 1);
}
export function setVersi(v) {
  state.versi = document.body.dataset.versi = v;
  $('bTukar').ariaLabel = v === 'siang' ? 'Ganti ke malam' : 'Ganti ke siang';
}
// tombol menghilang sendiri saat layar dibiarkan
let idle;
export function wake() {
  document.body.classList.remove('diam');
  clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('diam'), 3000);
}
for (const ev of ['pointermove', 'pointerdown', 'keydown']) addEventListener(ev, wake);
