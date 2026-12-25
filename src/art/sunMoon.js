// Gambar akhir: matahari dan bulan, masing-masing sendiri.
import { ART_Y, ART_W, rand } from '../utils.js';
import { drawName } from './name.js';

export const SUN = { x: 390, y: 455, r: 205 }, HOLLOW = { x: 470, y: 390, r: 285 };
export function drawSun(g) {
  for (let i = 0; i < 18; i++) {
    g.save(); g.translate(SUN.x, SUN.y); g.rotate((i + .5) / 18 * Math.PI * 2);
    const long = i % 2;
    g.fillStyle = long ? '#ffd42e' : '#ff7a3c';
    g.beginPath(); g.moveTo(224, -30);
    g.quadraticCurveTo(272, -22, long ? 344 : 300, 0);
    g.quadraticCurveTo(272, 22, 224, 30); g.fill(); g.restore();
  }
  const gs = g.createRadialGradient(SUN.x, SUN.y, 20, SUN.x, SUN.y, SUN.r);
  gs.addColorStop(0, '#f0641c'); gs.addColorStop(.72, '#f58a1f'); gs.addColorStop(.86, '#ffc02e'); gs.addColorStop(1, '#ffe05a');
  g.fillStyle = gs; g.beginPath(); g.arc(SUN.x, SUN.y, SUN.r, 0, 7); g.fill();
  g.fillStyle = '#fffbe8'; drawName(g, SUN.x - 4, SUN.y, 320, 250, 13);
}
export function drawMoon(g) {
  const gm = g.createLinearGradient(80, 800, 600, 200);
  gm.addColorStop(0, '#e9f4ff'); gm.addColorStop(.5, '#8fb8ff'); gm.addColorStop(1, '#9a72e8');
  g.fillStyle = gm; g.beginPath(); g.arc(390, 470, 340, 0, 7); g.fill();
  for (const [x, y, r] of [[150, 560, 34], [260, 710, 44], [420, 750, 24], [110, 430, 22], [560, 720, 26], [190, 640, 16]]) {
    g.fillStyle = '#5870c4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = '#c4dcff'; g.beginPath(); g.arc(x + 5, y - 5, r * .62, 0, 7); g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.arc(HOLLOW.x, HOLLOW.y, HOLLOW.r, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#ffd98a'; drawName(g, 485, 395, 400, 300, 15);
  for (const [x, y, r] of [[110, 175, 36], [215, 95, 20], [712, 730, 28], [660, 105, 26], [752, 235, 17], [600, 830, 16]]) {
    g.fillStyle = '#fff1b8'; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * .36 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    g.fill();
  }
}

const SCALE = ART_W / 700;
export const toWorld = (px, py) => [(px - 390) * SCALE, ART_Y - (py - 455) * SCALE];
// bagian: 0 bulan & bintang (berdenyut), 1 badan matahari / nama, 2 sinar matahari (berputar)
export const sunPart = (x, y) => Math.hypot(x - SUN.x, y - SUN.y) <= SUN.r + 6 ? 1 : 2;
export const moonPart = (x, y) => Math.hypot(x - HOLLOW.x, y - HOLLOW.y) < HOLLOW.r - 25 ? 1 : 0;

export function sampleArt(draw, partOf, n) {
  const c = document.createElement('canvas'); c.width = 800; c.height = 900;
  const g = c.getContext('2d', { willReadFrequently: true });
  draw(g);
  const d = g.getImageData(0, 0, 800, 900).data;
  let filled = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 128) filled++;
  const step = Math.sqrt(filled / n);
  const pts = [];
  for (let y = 0; y < 900; y += step) for (let x = 0; x < 800; x += step) {
    const px = Math.min(799, Math.max(0, Math.round(x + rand(-.3, .3) * step)));
    const py = Math.min(899, Math.max(0, Math.round(y + rand(-.3, .3) * step)));
    const i = (py * 800 + px) * 4;
    if (d[i + 3] <= 128) continue;
    pts.push({ p: toWorld(px, py), c: [d[i], d[i + 1], d[i + 2]], part: partOf(px, py) });
  }
  return { pts: pts.sort(() => Math.random() - .5), size: step * SCALE };
}
