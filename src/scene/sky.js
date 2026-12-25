import * as THREE from 'three';
import { scene } from '../renderer.js';
import { uniforms } from './flowers.js';

export const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { uTop: { value: new THREE.Color() }, uLow: uniforms.uFog, uRange: { value: new THREE.Vector2() }, uTime: uniforms.uTime, uNight: { value: 1 }, uWater: { value: 0 } },
  vertexShader: `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `
    uniform vec3 uTop, uLow; uniform vec2 uRange; uniform float uTime, uNight, uWater; varying vec3 vDir;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
    }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    vec3 heaven(vec3 d) {
      vec3 col = mix(uLow, uTop, smoothstep(uRange.x, uRange.y, d.y));
      if (uNight < 1.) {                                             // awan lembut
        vec2 q = d.xz / (max(d.y, 0.) + .16);
        float c = smoothstep(.46, .82, fbm(q * vec2(.9, 1.5) + vec2(uTime * .02, 3.))) * smoothstep(.0, .14, d.y);
        col = mix(col, mix(vec3(1., .72, .52), vec3(1., .95, .9), smoothstep(.05, .45, d.y)), c * .75 * (1. - uNight));
      }
      if (uNight > 0.) {                                             // aurora
        for (int i = 0; i < 2; i++) {
          float k = float(i);
          float base = .15 + k * .17 + .07 * sin(d.x * 3.4 + uTime * .13 + k * 2.) + .05 * noise(vec2(d.x * 5. + k * 9., uTime * .12));
          float x = d.y - base;
          float ray = .3 + .7 * noise(vec2(d.x * 26. + k * 31., uTime * .35));
          float a = smoothstep(-.03, .02, x) * exp(-max(x, 0.) * 6.5) * ray;
          col += a * mix(vec3(.05, .75, .55), vec3(.45, .16, .95), clamp(x * 5. + k * .4, 0., 1.)) * (.42 - k * .14) * uNight;
        }
      }
      return col;
    }
    void main() {
      vec3 d = normalize(vDir);
      vec3 col = heaven(vec3(d.x, abs(d.y) * step(0., d.y), d.z));
      if (d.y < 0. && uWater > 0.) {
        vec2 w = d.xz / max(-d.y, .012);
        float calm = smoothstep(0., .06, -d.y);
        float n = noise(w * vec2(1.4, 3.2) + vec2(uTime * .25, uTime * .7)) + .5 * noise(w * vec2(3.1, 7.) - uTime * .6) - .75;
        vec3 water = heaven(normalize(vec3(d.x + n * .05 * calm, max(.002, -d.y + n * .11 * calm), d.z)));
        water = mix(water, uTop, .28 + .3 * calm) * mix(.86, .62, calm);
        float path = exp(-pow(d.x / (.09 - d.y * .5), 2.));            // jalur cahaya di air
        float glint = smoothstep(.2, .62, n) * path * smoothstep(0., .02, -d.y) * smoothstep(.3, .08, -d.y);
        water += glint * mix(vec3(1., .74, .34), vec3(.6, .72, 1.), uNight) * .8;
        col = mix(col, water, uWater);
      }
      gl_FragColor = vec4(col, 1.);
    }`,
}));
sky.renderOrder = -1; sky.frustumCulled = false;
scene.add(sky);
