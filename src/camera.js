import * as THREE from 'three';
import { LIFT, AIR } from './config.js';
import { ART_Y, ART_W, CALM, mixLin, smooth } from './utils.js';
import { camera } from './renderer.js';
import { zoom, stepZoom } from './zoom.js';

export const drag = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0 };
const look = new THREE.Vector3(), endPos = new THREE.Vector3(), endLook = new THREE.Vector3(0, AIR + 1.4, 0);
export function placeCamera(show, dt) {
  const p = smooth(1, LIFT, show);           // diam sebentar supaya namanya terbaca
  const height = 27 - 23 * Math.pow(p, .65);
  const radius = .1 + 13 * Math.sin(p * Math.PI * .5);
  const ang = Math.PI * .5 + (CALM ? 0 : 1 - p) * Math.PI * 2;
  const wide = 1 + (Math.max(1, .68 / camera.aspect) - 1) * (1 - p);   // layar tegak: mundur di awal
  camera.position.set(Math.cos(ang) * radius * wide, height * wide, Math.sin(ang) * radius * wide);
  look.set(0, 3 * p * p, -6 * p * p);                                  // menengadah ke langit di akhir putaran

  const q = smooth(LIFT, LIFT + 3.2, show);
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // kamera rendah di atas air; gambar dan pantulannya dibingkai dengan geser lensa, jadi tidak miring
  const tall = camera.aspect < .8;
  const viewH = Math.max(ART_W * 1.14 / camera.aspect, 17.6);
  const middle = ART_Y + 6.2 + (tall ? viewH * .1 : .8) - viewH / 2;
  endPos.set(0, endLook.y, viewH / (2 * tan));
  camera.position.lerp(endPos, q);
  look.lerp(endLook, q);

  // geser pandangan hasil drag
  const ease = 1 - Math.exp(-dt * 5);
  drag.yaw += (drag.tYaw - drag.yaw) * ease;
  drag.pitch += (drag.tPitch - drag.pitch) * ease;
  const off = camera.position.clone().sub(look);
  const s = new THREE.Spherical().setFromVector3(off);
  s.theta += drag.yaw;
  s.phi = THREE.MathUtils.clamp(s.phi + drag.pitch, .02, Math.PI * .56);
  camera.position.copy(look).add(off.setFromSpherical(s));
  camera.position.y = Math.max(mixLin(1.6, AIR + .5, q), camera.position.y);
  camera.lookAt(look);

  stepZoom(dt);
  camera.zoom = zoom.z;
  const lens = innerHeight * (endLook.y - middle) / viewH * q;
  camera.setViewOffset(innerWidth, innerHeight, zoom.x, lens * zoom.z + zoom.y, innerWidth, innerHeight);
}
