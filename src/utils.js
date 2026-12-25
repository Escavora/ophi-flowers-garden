import * as THREE from 'three';

export const MOBILE = Math.min(innerWidth, innerHeight) < 700;
export const N = MOBILE ? 9000 : 13000;
export const BUTTERFLIES = MOBILE ? 260 : 450;
export const ART_Y = 13, ART_W = 12;
export const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;   // versi gerakan tenang

export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const clamp = x => Math.min(1, Math.max(0, x));
export const pick = list => list[Math.floor(Math.random() * list.length)];
export const mixLin = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const $ = id => document.getElementById(id);

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
