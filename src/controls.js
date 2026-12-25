import * as THREE from 'three';
import { VERSI, LIFT, AWAKE } from './config.js';
import { $ } from './utils.js';
import { state } from './state.js';
import { canvas, camera, resize } from './renderer.js';
import { drag } from './camera.js';
import * as sound from './audio.js';
import { uniforms, plant } from './scene/flowers.js';
import { setVersi, wake } from './ui.js';

const toMoon = () => (state.versi === 'malam' ? 1 : 0);

function begin(pilihan) {
  const swap = pilihan !== state.versi;
  setVersi(pilihan);
  $('start').classList.add('pergi'); $('nav').hidden = false; wake();
  canvas.classList.toggle('redup', swap);
  setTimeout(() => {
    if (swap) { state.moon = state.moonTo = toMoon(); plant(); }
    canvas.classList.remove('redup'); state.show = 0; state.playing = true;
  }, swap ? 400 : 0);
}
function mulai(v) { sound.unlockAudio(); begin(v); sound.playMusic(); }
function setPaused(v) {
  state.paused = v;
  $('bPause').ariaPressed = v; $('bPause').ariaLabel = $('bPause').title = v ? 'Lanjutkan' : 'Jeda';
  if (v) sound.allAudio().forEach(a => a.pause()); else if (state.playing) sound.playMusic();
}
function seek(t) {
  state.show = t; drag.tYaw = drag.tPitch = 0; setPaused(false);
}
$('bSiang').onclick = () => mulai('siang');
$('bMalam').onclick = () => mulai('malam');
$('bTukar').onclick = () => {
  setVersi(state.versi === 'siang' ? 'malam' : 'siang');
  state.moonTo = toMoon(); setPaused(false);
};
$('bReplay').onclick = () => { state.moon = state.moonTo; plant(); sound.current().currentTime = 0; seek(0); };
$('bSkip').onclick = () => seek(AWAKE);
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
let down = null, rippleIdx = 0;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (project(e)) uniforms.uPointer.value.copy(hit);
  if (!down) return;
  drag.tYaw = THREE.MathUtils.clamp(drag.tYaw - (e.clientX - down.lx) * .005, -1.3, 1.3);
  drag.tPitch = THREE.MathUtils.clamp(drag.tPitch - (e.clientY - down.ly) * .004, -.9, .9);
  down.lx = e.clientX; down.ly = e.clientY;
});
canvas.addEventListener('pointerup', e => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && project(e)) {
    uniforms.uRipples.value[rippleIdx++ % 6].set(hit.x, hit.y, hit.z, state.clock);
    if (sound.ac && !sound.muted && !state.paused) VERSI[state.versi].nada.forEach((n, i) => sound.tone(n, sound.ac.currentTime + i * .07, .9, .04));
  }
  down = null;
  if (e.pointerType !== 'mouse') uniforms.uPointer.value.set(999, 999, 999);
});
canvas.addEventListener('pointercancel', () => { down = null; uniforms.uPointer.value.set(999, 999, 999); });
canvas.addEventListener('pointerleave', () => uniforms.uPointer.value.set(999, 999, 999));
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
  $('bSiang').disabled = $('bMalam').disabled = false;
}
