import * as THREE from 'three';
import { VERSI, LIFT, AIR } from '../config.js';
import { BUTTERFLIES, ART_Y, CALM, rand, pick, smooth, canvasTex } from '../utils.js';
import { scene } from '../renderer.js';
import { uniforms } from './flowers.js';

const tmpColor = new THREE.Color();

const wingTex = canvasTex(128, 128, g => {
  const wing = (cx, cy, rx, ry, rot) => {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, 7);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
    g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke();
  };
  wing(62, 46, 56, 33, -.4); wing(46, 92, 37, 26, .5);
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
  for (const [x, y] of [[104, 18], [112, 42], [90, 68], [70, 108], [40, 112]]) { g.beginPath(); g.moveTo(4, 70); g.lineTo(x, y); g.stroke(); }
});
const bGeo = new THREE.InstancedBufferGeometry();
{
  const pos = [], uv = [];
  for (const s of [-1, 1]) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
    pos.push(s * u * .5, (v - .5) * .65, 0); uv.push(u, v);
  }
  bGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}
bGeo.instanceCount = BUTTERFLIES;
const bPos = new THREE.InstancedBufferAttribute(new Float32Array(BUTTERFLIES * 3), 3).setUsage(THREE.DynamicDrawUsage);
const bDay = new Float32Array(BUTTERFLIES * 3), bNight = new Float32Array(BUTTERFLIES * 3), bSeed = new Float32Array(BUTTERFLIES);
const flock = [];
for (let i = 0; i < BUTTERFLIES; i++) {
  tmpColor.set(pick(VERSI.siang.kupu)).toArray(bDay, i * 3);
  tmpColor.set(pick(VERSI.malam.kupu)).toArray(bNight, i * 3);
  bSeed[i] = Math.random();
  flock.push({ r: rand(2, 17), h: rand(1.2, 6), a: rand(6.28), w: rand(.08, .3) * (Math.random() < .5 ? -1 : 1), ph: rand(6.28),
               ring: rand(6.6, 10), lift: rand(3) });
}
bGeo.setAttribute('iPos', bPos);
bGeo.setAttribute('iDay', new THREE.InstancedBufferAttribute(bDay, 3));
bGeo.setAttribute('iNight', new THREE.InstancedBufferAttribute(bNight, 3));
bGeo.setAttribute('iSeed', new THREE.InstancedBufferAttribute(bSeed, 1));
const butterflies = new THREE.Mesh(bGeo, new THREE.ShaderMaterial({
  uniforms: { uTime: uniforms.uTime, uArt: uniforms.uArt, uMap: { value: wingTex } },
  side: THREE.DoubleSide,
  vertexShader: `
    attribute vec3 iPos, iDay, iNight; attribute float iSeed; uniform float uTime, uArt;
    varying vec2 vUv; varying vec3 vCol;
    void main() {
      float flap = .25 + 1.05 * abs(sin(uTime * (6. + iSeed * 5.) + iSeed * 30.));
      vec3 p = vec3(position.x * cos(flap), position.y, abs(position.x) * sin(flap));
      float roll = sin(iSeed * 50.) * .6;
      p.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p.xy;
      vec4 mv = modelViewMatrix * vec4(iPos, 1.);
      mv.xyz += p * (.35 + iSeed * .3) * smoothstep(1., 5., -mv.z);
      gl_Position = projectionMatrix * mv;
      vUv = uv; vCol = mix(iDay, iNight, uArt);
    }`,
  fragmentShader: `
    uniform sampler2D uMap; varying vec2 vUv; varying vec3 vCol;
    void main() {
      vec4 t = texture2D(uMap, vUv);
      if (t.a < .3) discard;
      gl_FragColor = vec4(vCol * (.3 + t.a * .65) + pow(t.a, 6.) * .08, 1.);
    }`,
}));
butterflies.frustumCulled = false;
scene.add(butterflies);

export function moveButterflies(show, time) {
  const vortex = smooth(LIFT, LIFT + 1.4, show), settle = smooth(LIFT + 1.6, LIFT + 4, show);
  const turn = CALM ? .4 : 5, rise = CALM ? 1.5 : 5;
  flock.forEach((b, i) => {
    const a = b.a + time * b.w + vortex * turn;
    const x = Math.cos(a) * b.r * (1 - vortex * .5), z = Math.sin(a) * b.r * (1 - vortex * .5);
    const y = b.h + Math.sin(time * 1.4 + b.ph) * .4 + vortex * (b.lift * rise);
    const ea = b.ph + time * b.w * .5;                     // lingkaran di sekitar gambar
    const ex = Math.cos(ea) * b.ring * .92, ey = Math.max(AIR + 1 + b.lift * .5, ART_Y + Math.sin(ea) * b.ring) + Math.sin(time * 2 + b.ph) * .3;
    const ez = Math.sin(b.ph * 3) * 2.5;
    const hide = i % 3 && settle > .5;                     // sisakan sepertiga di akhir
    bPos.setXYZ(i, x + (ex - x) * settle, hide ? -50 : y + (ey - y) * settle, z + (ez - z) * settle);
  });
  bPos.needsUpdate = true;
}
