// Nama yang ditulis dengan font serif, dipakai taman dan gambar akhir.
import { NAMA } from '../config.js';

const FONT = "'Cormorant Garamond', serif";
await Promise.race([document.fonts.load(`italic 600 200px ${FONT}`), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
export function drawName(g, x, y, maxWidth, px, bold) {
  g.font = `italic 600 ${px}px ${FONT}`;
  const w = g.measureText(NAMA).width;
  if (w > maxWidth) g.font = `italic 600 ${px * maxWidth / w}px ${FONT}`;
  const m = g.measureText(NAMA);
  g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = bold;
  y += (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.strokeStyle = g.fillStyle; g.fillText(NAMA, x, y); g.strokeText(NAMA, x, y);
}
