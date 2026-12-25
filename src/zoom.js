// Zoom ke arah titik yang dicubit atau ditunjuk. x, y = geseran pandangan dalam piksel.
import { MathUtils } from 'three';
import { mixLin } from './utils.js';

const { clamp } = MathUtils;

const MIN = .7, MAX = 3;
export const zoom = { z: 1, x: 0, y: 0 };
const target = { z: 1, x: 0, y: 0 };

// geseran tidak boleh melewati tepi layar semula; tanpa zoom, pandangan kembali ke tengah
function limit() {
  const room = Math.max(0, target.z - 1) / 2;
  target.x = clamp(target.x, -room * innerWidth, room * innerWidth);
  target.y = clamp(target.y, -room * innerHeight, room * innerHeight);
}
export function zoomAt(factor, clientX, clientY) {
  const z = clamp(target.z * factor, MIN, MAX), k = z / target.z;
  const fx = clientX - innerWidth / 2, fy = clientY - innerHeight / 2;
  target.x = (fx + target.x) * k - fx;
  target.y = (fy + target.y) * k - fy;
  target.z = z;
  limit();
}
export function panBy(dx, dy) { target.x -= dx; target.y -= dy; limit(); }
export function resetZoom() { target.z = 1; target.x = target.y = 0; }
export function stepZoom(dt) {
  const k = 1 - Math.exp(-dt * 17);          // sama cepatnya di layar 60 Hz maupun 144 Hz
  for (const key in zoom) zoom[key] = mixLin(zoom[key], target[key], k);
}
