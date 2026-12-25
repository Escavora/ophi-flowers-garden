import * as THREE from 'three';
import { VERSI } from '../config.js';
import { N, CALM, rand, pick } from '../utils.js';
import { state } from '../state.js';
import { scene } from '../renderer.js';
import { atlas } from '../textures/atlas.js';
import { SUN, toWorld, sampleArt, drawSun, drawMoon, sunPart, moonPart } from '../art/sunMoon.js';
import { heartPoint, nameMask } from '../art/layout.js';
import { flowerMat } from '../shaders/flower.js';

const garden = new Float32Array(N * 3), info = new Float32Array(N * 4), extra = new Float32Array(N * 4);
const tmpColor = new THREE.Color();
for (let i = 0; i < N; i++) { info[i * 4 + 2] = Math.random(); info[i * 4 + 3] = rand(1.1); }

// siang: taman berbentuk matahari. malam: taman berbentuk hati.
function plantGarden(versi) {
  const v = VERSI[versi], day = versi === 'siang', nameZ = day ? 0 : -1.3;
  for (let i = 0; i < N; i++) {
    const f = i / N;
    let x, z, y = rand(.35, .9), type, size = rand(.3, .6);
    if (f < .1) {                            // garis tepi
      const a = f / .1 * Math.PI * 2;
      [x, z] = day ? [Math.cos(a) * 6, Math.sin(a) * 6] : heartPoint(a, .55);
      x += rand(-.35, .35); z += rand(-.35, .35); y = rand(.8, 1.05); type = pick(v.tepi); size = rand(.45, .7);
    } else if (f < .21) {                    // nama
      [x, z] = nameMask.point(); z += nameZ; y = rand(1.1, 1.3); type = 0; size = rand(.28, .38);
    } else if (day && f < .33) {             // sinar
      const a = Math.floor(rand(12)) / 12 * Math.PI * 2, u = 1 - Math.sqrt(Math.random()), w = rand(-1, 1) * (1 - u) * 1.15;
      const d = 6.9 + u * 3;
      x = Math.cos(a) * d - Math.sin(a) * w; z = Math.sin(a) * d + Math.cos(a) * w; type = pick([7, 7, 1]); size = rand(.4, .6);
    } else if (f < .64) {                    // isi
      do {
        const a = rand(Math.PI * 2), k = Math.sqrt(Math.random());
        [x, z] = day ? [Math.cos(a) * 5.8 * k, Math.sin(a) * 5.8 * k] : heartPoint(a, .53 * k);
      } while (nameMask.has(x, z - nameZ));
      type = pick(v.isi);
    } else {                                 // hamparan luar
      const d = (day ? 11 : 8) + Math.sqrt(Math.random()) * 24, a = rand(Math.PI * 2);
      x = Math.cos(a) * d; z = Math.sin(a) * d; size = rand(.22, .55); type = pick(v.luar);
    }
    garden.set([x, y, z], i * 3);
    info[i * 4] = type; info[i * 4 + 1] = size;
  }
}

function buildTarget(art, slot) {
  const target = new Float32Array(N * 3), tint = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = art.pts[i % art.pts.length];
    target.set([a.p[0], a.p[1], rand(-.12, .12) + (a.part === 1 ? .25 : 0)], i * 3);
    tmpColor.setRGB(a.c[0] / 255, a.c[1] / 255, a.c[2] / 255, THREE.SRGBColorSpace);
    tint.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3);
    const accent = a.part !== 1 && Math.random() < .07 ? 1.9 : 1;      // beberapa bunga lebih besar
    extra.set([a.part, art.size * rand(1.55, 2.1) * accent], i * 4 + slot * 2);
  }
  return { target, tint };
}
const sunArt = buildTarget(sampleArt(drawSun, sunPart, N), 0), moonArt = buildTarget(sampleArt(drawMoon, moonPart, N), 1);

export const uniforms = {
  uTime: { value: 0 }, uShow: { value: 0 }, uAtlas: { value: atlas }, uBeat: { value: 9 },
  uSun: { value: new THREE.Vector2(...toWorld(SUN.x, SUN.y)) },
  uArt: { value: 0 }, uFog: { value: new THREE.Color() }, uDeep: { value: new THREE.Color() }, uSwirl: { value: CALM ? .15 : 1 },
  uPointer: { value: new THREE.Vector3(999, 999, 999) },
  uRipples: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, -99)) },
  uClock: { value: 0 },
};

export const quad = new THREE.PlaneGeometry(1, 1);
export const fGeo = new THREE.InstancedBufferGeometry();
fGeo.index = quad.index; fGeo.attributes.position = quad.attributes.position; fGeo.attributes.uv = quad.attributes.uv;
fGeo.instanceCount = N;
for (const [name, arr, k] of [['aGarden', garden, 3], ['aSun', sunArt.target, 3], ['aMoon', moonArt.target, 3], ['aSunTint', sunArt.tint, 3], ['aMoonTint', moonArt.tint, 3], ['aInfo', info, 4], ['aExtra', extra, 4]])
  fGeo.setAttribute(name, new THREE.InstancedBufferAttribute(arr, k));

const flowers = new THREE.Mesh(fGeo, flowerMat({ ...uniforms, uMirror: { value: 0 } }));
export const mirror = new THREE.Mesh(fGeo, flowerMat({ ...uniforms, uMirror: { value: 1 } }));
flowers.frustumCulled = mirror.frustumCulled = false;
scene.add(flowers, mirror);

export function plant() {
  plantGarden(state.versi);
  fGeo.attributes.aGarden.needsUpdate = fGeo.attributes.aInfo.needsUpdate = true;
}
