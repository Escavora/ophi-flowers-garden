import * as THREE from 'three';
import { LIFT, AWAKE, AIR } from '../config.js';

export const flowerMat = uniforms => new THREE.ShaderMaterial({
  uniforms,
  vertexShader: `
    attribute vec3 aGarden, aSun, aMoon, aSunTint, aMoonTint; attribute vec4 aInfo, aExtra;
    uniform float uTime, uShow, uBeat, uClock, uArt, uSwirl, uMirror; uniform vec2 uSun; uniform vec3 uPointer; uniform vec4 uRipples[6];
    varying vec2 vUv; varying vec3 vTint; varying float vMorph, vGlow, vFog, vDeep; varying vec2 vPos;
    void main() {
      float seed = aInfo.z;
      float m = smoothstep(0., 1.9, uShow - ${LIFT.toFixed(2)} - aInfo.w);
      float awake = smoothstep(${AWAKE.toFixed(2)}, ${(AWAKE + 1.2).toFixed(2)}, uShow);

      vec3 g = aGarden;
      g.x += sin(uTime * 1.3 + seed * 20.) * .05;
      float beat = exp(-pow(length(g.xz) - uBeat * 9., 2.) * .5) * step(uBeat, 3.);
      g.y += beat * .35;

      float k = smoothstep(0., 1., uArt * 1.65 - aInfo.w * .59);   // 0 matahari, 1 bulan
      float part = k < .5 ? aExtra.x : aExtra.z;
      vec3 t = aSun;
      if (aExtra.x > 1.5) {                       // sinar matahari berputar
        float a = awake * (uShow - ${AWAKE.toFixed(2)}) * .12;
        vec2 d = t.xy - uSun;
        t.xy = uSun + mat2(cos(a), sin(a), -sin(a), cos(a)) * d;
      }
      t = mix(t, aMoon, k);
      float burst = sin(k * 3.14159) * uSwirl;     // buyar saat siang dan malam bertukar
      t += burst * vec3(cos(seed * 40.) * 5., sin(seed * 63.) * 4.5, seed * 6.);
      t.z += sin(length(t.xy - uSun) * 1.6 - uTime * 2.2) * .16 + sin(uTime * 1.7 + seed * 30.) * .03;
      t.y += sin(uTime * .8) * .12;

      vec3 p = mix(g, t, m);
      float swirl = sin(m * 3.14159) * uSwirl;
      float a = swirl * (3.5 + seed * 2.);
      p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
      p.xz *= 1. - swirl * .35;
      p.y += swirl * (seed * 8. - 1.);

      float ripple = 0.;
      for (int i = 0; i < 6; i++) {
        float age = uClock - uRipples[i].w;
        if (age < 0. || age > 2.5) continue;
        float d = distance(p, uRipples[i].xyz);
        ripple += exp(-pow(d - age * 6., 2.) * 1.6) * (1. - age / 2.5);
      }
      p += mix(vec3(0., .9, 0.), vec3(0., 0., 1.4), m) * ripple;

      vec3 away = p - uPointer; away.z = 0.;       // kursor menyibak kelopak
      float near = smoothstep(1.3, 0., length(away)) * smoothstep(.9, 1., m);
      p += normalize(away + .001) * near * .7;

      float size = mix(aInfo.y, mix(aExtra.y, aExtra.w, k), m) * (1. + swirl * .3 + burst * .5 + ripple * .5);
      float spin = seed * 6.28 + m * 4.;
      float calm = step(uSwirl, .5);                                // mekar: dari tengah ke luar, nama paling akhir
      float wait = (1. - calm) * (mix(min(length(aGarden.xz), 30.) / 30. * 1.5, 1.6, step(1.08, aGarden.y)) + seed * .25);
      float grow = 1. - pow(1. - clamp((uShow - wait) / .9, 0., 1.), 3.);
      float open = max(grow, m);
      size *= mix(.38, 1., open);
      spin += (1. - open) * 2.4 * (1. - calm);
      vec2 corner = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * position.xy;
      corner.y *= mix(.6 + .4 * fract(seed * 17.), 1., m);          // tiap bunga menoleh sedikit berbeda
      vDeep = 0.;
      if (uMirror > .5) {                                            // pantulan di air
        size *= smoothstep(.75, 1., m);
        p.y = 2. * ${AIR.toFixed(1)} - p.y;
        vDeep = clamp((${AIR.toFixed(1)} - p.y) / 13., 0., 1.);
        p.x += (sin(p.y * 2.6 + uTime * 1.7) + .5 * sin(p.y * 6.1 - uTime * 2.3)) * (.05 + vDeep * .3);
      }
      vPos = p.xy;
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      mv.xy += corner * size;
      gl_Position = projectionMatrix * mv;

      float type = aInfo.x;
      vUv = (uv + vec2(mod(type, 4.), 1. - floor(type / 4.))) * vec2(.25, .5);
      vTint = mix(aSunTint, aMoonTint, k); vMorph = m;
      float wave = sin(uTime * (2. + seed * 4.) + seed * 40.);
      float bed = mix(.86 + .08 * wave, .76 + .3 * wave, uArt) * (.58 + .42 * smoothstep(.3, 1., aGarden.y))
                + step(1.08, aGarden.y) * .22;                       // nama selalu terang
      vGlow = mix(bed, .84 + .09 * wave, m) + ripple * .8 + beat * .3
            + awake * (part < .5 ? .1 + .1 * sin(uTime * 2.) : .05);
      vGlow *= mix(.72, 1., open);
      vFog = smoothstep(16., 36., length(aGarden.xz)) * .75 * (1. - m);
    }`,
  fragmentShader: `
    uniform sampler2D uAtlas; uniform vec3 uFog;
    varying vec2 vUv; varying vec3 vTint; varying float vMorph, vGlow, vFog, vDeep; varying vec2 vPos; uniform vec3 uDeep; uniform float uMirror, uTime;
    void main() {
      vec4 tex = texture2D(uAtlas, vUv);
      if (tex.a < .5) discard;
      float lum = dot(tex.rgb, vec3(.3, .59, .11));
      vec3 painted = vTint * (.72 + lum * .7);
      vec3 col = mix(tex.rgb, painted, smoothstep(.45, 1., vMorph)) * vGlow;
      col = mix(col, uFog, vFog);
      if (uMirror > .5) {
        float band = sin(vPos.y * 8. - uTime * 2.2 + sin(vPos.x * 1.3 + uTime) * 1.4);
        if (band > 1.02 - vDeep * .75) discard;                      // riak memecah pantulan
        col = mix(col, uDeep, .22 + vDeep * .45);
      }
      gl_FragColor = vec4(col, 1.);
    }`,
});
