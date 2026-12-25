// Satu lagu per versi, berganti dengan memudar.
import { VERSI } from './config.js';
import { clamp } from './utils.js';
import { state } from './state.js';

export let ac, muted = false, userAudio;
export const lagu = {};
for (const v in VERSI) { lagu[v] = new Audio(VERSI[v].lagu); lagu[v].preload = 'auto'; lagu[v].loop = true; lagu[v].level = 0; }
export const allAudio = () => userAudio ? [...Object.values(lagu), userAudio] : Object.values(lagu);
export function playMusic() {
  const now = userAudio || lagu[state.versi];
  now.play().catch(() => {});
}
export function fadeMusic(dt) {
  const now = userAudio || lagu[state.versi];
  for (const a of allAudio()) {
    a.level = clamp(a.level + (a === now ? dt / 1.5 : -dt / 2.5));
    a.volume = a.level; a.muted = muted;
    if (a !== now && a.level === 0 && !a.paused) { a.pause(); a.currentTime = 0; }
  }
}
export function tone(midi, at, dur, vol) {                                    // denting halus saat bunga disentuh
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + .03);
  g.gain.exponentialRampToValueAtTime(.001, at + dur);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + dur);
}

export const current = () => userAudio || lagu[state.versi];
export function unlockAudio() { ac ??= new AudioContext(); }
export function toggleMute() { muted = !muted; return muted; }
export function useSong(file) {
  userAudio?.pause();
  userAudio = new Audio(URL.createObjectURL(file)); userAudio.loop = true; userAudio.level = 0;
}

// denting pendek, dipakai saat mengetuk taman dan membuka surat
export function chime(nada) {
  if (ac && !muted) nada.forEach((n, i) => tone(n, ac.currentTime + i * .07, .9, .04));
}
