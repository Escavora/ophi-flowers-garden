import * as THREE from 'three';
import { MOBILE, ART_Y, rand, clamp, canvasTex } from '../utils.js';
import { state } from '../state.js';
import { scene } from '../renderer.js';
import { quad, uniforms } from './flowers.js';

// bintang, kunang-kunang, matahari/bulan di langit, cahaya, bintang jatuh, kelopak
const dotTex = canvasTex(64, 64, g => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
function points(n, size, color, place) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set(place(), i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, color, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(p);
  return p;
}
export const stars = points(4000, .7, 0xcfd6ff, () => {
  const a = rand(6.28), h = rand(-.15, 1), r = 130, s = Math.sqrt(1 - h * h);
  return [Math.cos(a) * s * r, h * r, Math.sin(a) * s * r];
});
export const fireflies = points(500, .22, 0xffd98a, () => [rand(-18, 18), rand(.6, 6), rand(-18, 18)]);
const orbTex = canvasTex(256, 256, g => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.36, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.24)'); gr.addColorStop(.6, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
export const skyOrb = new THREE.Sprite(new THREE.SpriteMaterial({ map: orbTex, color: 0xfff6e8, transparent: true, depthWrite: false }));
skyOrb.scale.setScalar(20); skyOrb.position.set(12, 18, -60);
scene.add(skyOrb);

// cahaya di belakang matahari / bulan
const haloTex = canvasTex(256, 256, g => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, a] of [[0, .6], [.35, .42], [.6, .16], [.82, .04], [1, 0]]) gr.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
export const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
halo.position.set(0, ART_Y, -2);
scene.add(halo);

// bintang jatuh (malam)
const meteor = new THREE.Mesh(new THREE.PlaneGeometry(7, .09), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  map: canvasTex(256, 4, g => { const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(160,190,255,0)'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 4); }),
}));
meteor.rotation.z = -.5;
scene.add(meteor);
export function moveMeteor(night) {
  const { clock, show } = state;
  const turn = Math.floor(clock / 4.5), t = clock % 4.5 / .9, seed = Math.abs(Math.sin(turn * 91.7) * 43758) % 1;
  meteor.visible = night > .9 && t < 1 && show > 5;
  meteor.position.set(-24 + seed * 26 + t * 15, 30 - seed * 5 - t * 8.2, -22);
  meteor.material.opacity = Math.sin(clamp(t) * Math.PI);
}

// kelopak melayang
const pGeo = new THREE.InstancedBufferGeometry();
pGeo.index = quad.index; pGeo.setAttribute('position', quad.attributes.position);
pGeo.instanceCount = MOBILE ? 90 : 160;
pGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: pGeo.instanceCount * 4 }, () => Math.random()), 4));
export const petals = new THREE.Mesh(pGeo, new THREE.ShaderMaterial({
  uniforms: { uTime: uniforms.uTime, uArt: uniforms.uArt, uBase: { value: 0 } }, side: THREE.DoubleSide,
  vertexShader: `
    attribute vec4 aSeed; uniform float uTime, uArt, uBase; varying vec2 vP; varying vec3 vC;
    void main() {
      vec4 s = aSeed; float t = uTime * (.6 + s.w * .7) + s.x * 40.;
      vec3 p = vec3((s.x - .5) * 30. + sin(t) * 1.1, uBase + mod(s.y * 17. - uTime * (.4 + s.z * .5), 17.), (s.z - .5) * 14. + 2.);
      vec2 c = position.xy * vec2(.2, .34) * (.7 + s.w * .7);
      c.x *= .25 + .75 * abs(cos(t * 1.3));                          // berguling di udara
      float a = t * .7; c = mat2(cos(a), sin(a), -sin(a), cos(a)) * c;
      vec4 mv = modelViewMatrix * vec4(p, 1.); mv.xy += c;
      gl_Position = projectionMatrix * mv; vP = position.xy * 2.;
      vC = mix(mix(vec3(1., .42, .5), vec3(1., .82, .55), s.w), mix(vec3(.55, .5, 1.), vec3(.85, .9, 1.), s.w), uArt) * (.65 + .35 * abs(cos(t * 1.3)));
    }`,
  fragmentShader: `
    varying vec2 vP; varying vec3 vC;
    void main() {
      float w = .8 * sqrt(max(0., 1. - vP.y * vP.y)) * (.72 + .28 * vP.y);
      if (abs(vP.x) > w) discard;
      gl_FragColor = vec4(vC * (.8 + .25 * vP.y), 1.);
    }`,
}));
petals.frustumCulled = false;
scene.add(petals);
