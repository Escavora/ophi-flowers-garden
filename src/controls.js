import * as THREE from 'three';
import { VERSI, LIFT, AWAKE, PESAN_RAHASIA } from './config.js';
import { $ } from './utils.js';
import { state } from './state.js';
import { canvas, camera, resize } from './renderer.js';
import { drag } from './camera.js';
import { zoom, zoomAt, panBy, resetZoom } from './zoom.js';
import * as sound from './audio.js';
import { uniforms, plant } from './scene/flowers.js';
import { setVersi, wake } from './ui.js';
import { sapa, bukaJendela } from './intro.js';

const toMoon = () => (state.versi === 'malam' ? 1 : 0);

// layar diredupkan dulu supaya pergantian tidak melompat; panggilan baru membatalkan yang lama
let tunda;
function redupLalu(aksi) {
  clearTimeout(tunda);
  canvas.classList.add('redup');
  tunda = setTimeout(() => { aksi(); canvas.classList.remove('redup'); }, 230);
}
function lompat(t) {
  redupLalu(() => { state.moon = state.moonTo = toMoon(); plant(); state.playing = true; seek(t); });
}
function begin(pilihan) {
  const swap = pilihan !== state.versi;
  setVersi(pilihan);
  $('start').classList.add('pergi'); $('nav').hidden = false; wake();
  const jalan = () => { state.show = 0; state.playing = true; };
  if (swap) redupLalu(() => { state.moon = state.moonTo = toMoon(); plant(); jalan(); });
  else jalan();
}
function mulai(v) { sound.unlockAudio(); begin(v); sound.playMusic(); }
function setPaused(v) {
  state.paused = v;
  $('bPause').ariaPressed = v; $('bPause').ariaLabel = $('bPause').title = v ? 'Lanjutkan' : 'Jeda';
  if (v) sound.allAudio().forEach(a => a.pause()); else if (state.playing) sound.playMusic();
}
function seek(t) {
  state.show = t; drag.tYaw = drag.tPitch = 0; resetZoom(); setPaused(false);
}
for (const [id, versi] of [['bSiang', 'siang'], ['bMalam', 'malam']])
  $(id).onclick = () => { bukaJendela($(id), versi); mulai(versi); };
$('pesanRahasia').textContent = PESAN_RAHASIA;
$('emas').onclick = () => { $('surat').showModal(); sound.chime(VERSI[state.versi].nada); };
$('bTukar').onclick = () => {
  setVersi(state.versi === 'siang' ? 'malam' : 'siang');
  state.moonTo = toMoon(); setPaused(false);
};
$('bReplay').onclick = () => { sound.current().currentTime = 0; lompat(0); };
$('bSkip').onclick = () => lompat(AWAKE);
$('bPause').onclick = () => setPaused(!state.paused);
$('bSound').onclick = () => {
  const muted = sound.toggleMute();
  $('bSound').ariaPressed = muted; $('bSound').ariaLabel = $('bSound').title = muted ? 'Nyalakan suara' : 'Bisukan';
};
$('bMusik').onclick = () => $('fMusic').click();
$('fMusic').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  sound.useSong(f);
  $('bReplay').click();
};
document.addEventListener('visibilitychange', () => {      // musik ikut berhenti saat tab ditinggal
  if (state.paused || !state.playing) return;
  if (document.hidden) sound.allAudio().forEach(a => a.pause()); else sound.playMusic();
});

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
const artPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.7);
function project(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(state.show > LIFT + 1.5 ? artPlane : floorPlane, hit);
}
let down = null, rippleIdx = 0, pinch = null;
const fingers = new Map();
const away = () => uniforms.uPointer.value.set(999, 999, 999);
function measure() {
  const [a, b] = [...fingers.values()];
  return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 1) down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
  else { down = null; pinch = measure(); away(); }        // dua jari: zoom, bukan putar atau ketuk
});
canvas.addEventListener('pointermove', e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size > 1) {
    const now = measure();
    zoomAt(now.d / pinch.d, now.x, now.y);
    panBy(now.x - pinch.x, now.y - pinch.y);
    pinch = now;
    return;
  }
  if (project(e)) uniforms.uPointer.value.copy(hit);
  if (!down) return;
  drag.tYaw = THREE.MathUtils.clamp(drag.tYaw - (e.clientX - down.lx) * .005 / zoom.z, -1.3, 1.3);
  drag.tPitch = THREE.MathUtils.clamp(drag.tPitch - (e.clientY - down.ly) * .004 / zoom.z, -.9, .9);
  down.lx = e.clientX; down.ly = e.clientY;
});
function lift(e) {
  fingers.delete(e.pointerId);
  if (fingers.size > 1) pinch = measure();
}
canvas.addEventListener('pointerup', e => {
  lift(e);
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && project(e)) {
    uniforms.uRipples.value[rippleIdx++ % 6].set(hit.x, hit.y, hit.z, state.clock);
    if (!state.paused) sound.chime(VERSI[state.versi].nada);
  }
  down = null;
  if (e.pointerType !== 'mouse') away();
});
canvas.addEventListener('pointercancel', e => { lift(e); down = null; away(); });
canvas.addEventListener('pointerleave', away);
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
  zoomAt(Math.exp(-px * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY);     // ctrlKey = cubit di touchpad
}, { passive: false });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !state.playing || $('surat').open) return;
  if (e.key === '+' || e.key === '=') zoomAt(1.2, innerWidth / 2, innerHeight / 2);
  else if (e.key === '-') zoomAt(1 / 1.2, innerWidth / 2, innerHeight / 2);
  else if (e.key === '0') resetZoom();
});
addEventListener('resize', resize);

// Menyiapkan keadaan awal.
export function start() {
  const jam = new Date().getHours();
  setVersi(jam >= 5 && jam < 18 ? 'siang' : 'malam');          // awalnya ikut jam
  const params = new URLSearchParams(location.search);
  if (params.has('t')) {                     // hanya untuk mengecek: ?t=12&v=siang&freeze
    setVersi(params.get('v') === 'siang' ? 'siang' : 'malam');
    $('start').classList.add('pergi'); $('nav').hidden = false; state.playing = true; wake();
    state.show = +params.get('t') || 0;
  }
  state.moon = state.moonTo = toMoon(); plant();
  if (params.has('moon')) state.moon = state.moonTo = +params.get('moon');
  if (params.has('freeze')) { state.clock = state.show; setPaused(true); }
  resize();
  $('sapa').textContent = '';
  if (!params.has('t')) sapa();
}
