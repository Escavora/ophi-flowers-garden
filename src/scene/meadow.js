import * as THREE from 'three';
import { MOBILE, rand, canvasTex } from '../utils.js';
import { scene } from '../renderer.js';

const tmpColor = new THREE.Color();

export const meadow = new THREE.Group();
export const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1024, 1024, g => {
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1600; i++) {                                    // rumput belang terang-gelap
    const x = rand(1024), y = rand(1024), d = rand(8, 46), gr = g.createRadialGradient(x, y, 0, x, y, d), c = Math.random() < .5 ? '40,52,40' : '205,215,150';
    gr.addColorStop(0, `rgba(${c},.3)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - d, y - d, d * 2, d * 2);
  }
}) }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -.05;
const bladeGeo = new THREE.BufferGeometry();
bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute([-.03, 0, 0, .03, 0, 0, 0, 1, 0], 3));
const BLADES = MOBILE ? 9000 : 18000;
export const grass = new THREE.InstancedMesh(bladeGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), BLADES);
const dummy = new THREE.Object3D();
for (let i = 0; i < BLADES; i++) {
  const r = Math.sqrt(Math.random()) * 30, a = rand(Math.PI * 2);
  dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
  dummy.rotation.set(rand(-.25, .25), rand(6.28), rand(-.25, .25));
  dummy.scale.set(1, rand(.3, .9), 1);
  dummy.updateMatrix();
  grass.setMatrixAt(i, dummy.matrix);
  grass.setColorAt(i, tmpColor.setHSL(rand(.3, .42), .6, rand(.06, .17)));
}
meadow.add(ground, grass);
scene.add(meadow);
