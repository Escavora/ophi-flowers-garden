// Bentuk taman: hati dan nama.
import { pick } from '../utils.js';
import { drawName } from './name.js';

export function heartPoint(a, s) {
  const x = 16 * Math.sin(a) ** 3;
  const z = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
  return [x * s, z * s];
}
// nama yang ditulis dengan aster di tengah taman
export const nameMask = (() => {
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; drawName(g, 320, 240, 580, 420, 9);
  const d = g.getImageData(0, 0, 640, 480).data, on = [];
  for (let i = 0; i < 640 * 480; i += 3) if (d[i * 4 + 3] > 128) on.push(i);
  const unit = 8.2 / 560;
  return {
    point: () => { const i = pick(on); return [(i % 640 - 320) * unit, (Math.floor(i / 640) - 240) * unit]; },
    has: (x, z) => { const px = Math.round(x / unit + 320), py = Math.round(z / unit + 240); return px >= 0 && px < 640 && py >= 0 && py < 480 && d[(py * 640 + px) * 4 + 3] > 128; },
  };
})();
