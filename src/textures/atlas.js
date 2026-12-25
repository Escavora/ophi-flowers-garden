// Atlas bunga: digambar di canvas, tanpa file gambar.
import { canvasTex } from '../utils.js';

function petalRing(g, n, len, wid, inner, outer, rot = 0) {
  const shape = (l, w) => {
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(l * .35, -w, l, -w * .8, l, 0);
    g.bezierCurveTo(l, w * .8, l * .35, w, 0, 0);
  };
  for (let i = 0; i < n; i++) {
    g.save(); g.rotate(rot + i / n * Math.PI * 2);
    const l = len * (1 - .07 * (i * 7 % 3) / 2);
    const gr = g.createLinearGradient(0, 0, l, 0);
    gr.addColorStop(0, inner); gr.addColorStop(.8, outer); gr.addColorStop(1, outer);
    g.shadowColor = 'rgba(38,0,24,.55)'; g.shadowBlur = 20; g.shadowOffsetY = 5;     // bayangan antar kelopak
    g.fillStyle = gr; shape(l, wid); g.fill();
    g.shadowColor = 'transparent';
    g.save(); shape(l, wid); g.clip();
    g.lineWidth = 1;                                                                 // urat halus
    for (let v = -3; v <= 3; v++) {
      g.strokeStyle = v % 2 ? 'rgba(255,255,255,.2)' : 'rgba(70,0,40,.16)';
      g.beginPath(); g.moveTo(l * .08, 0); g.quadraticCurveTo(l * .55, v * wid * .3, l, v * wid * .2); g.stroke();
    }
    const sheen = g.createRadialGradient(l * .72, -wid * .25, 1, l * .72, -wid * .25, l * .42);
    sheen.addColorStop(0, 'rgba(255,255,255,.16)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen; g.fillRect(0, -wid, l, wid * 2);
    g.restore(); g.restore();
  }
}
const center = (g, r, c1, c2) => {
  const gr = g.createRadialGradient(0, 0, 1, 0, 0, r);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
};
const FLOWERS = [
  g => { petalRing(g, 18, 118, 22, '#bfae92', '#e6dfd6'); center(g, 34, '#ffd84a', '#d0820c'); },           // 0 aster putih
  g => { for (let k = 0; k < 4; k++) petalRing(g, 6, 112 - k * 25, 62 - k * 12, '#a8430f', ['#ffb347', '#ffc46b', '#ffd48f', '#ffe3b3'][k], k * .5); center(g, 12, '#ffd9a0', '#c96a1b'); }, // 1 mawar jingga
  g => { for (let k = 0; k < 4; k++) petalRing(g, 6, 112 - k * 25, 62 - k * 12, '#8c0f45', ['#ff5c9a', '#ff7fb1', '#ff9fc6', '#ffc2da'][k], k * .55); }, // 2 mawar pink
  g => { petalRing(g, 8, 116, 44, '#4b0f8f', '#d88bff'); center(g, 24, '#fff0a0', '#d99200'); },              // 3 kosmos ungu
  g => { petalRing(g, 5, 112, 68, '#12248f', '#6fa8ff'); center(g, 22, '#ffffff', '#ffd23f'); },               // 4 biru
  g => { petalRing(g, 6, 116, 50, '#7a0016', '#ff4d5e'); petalRing(g, 6, 70, 34, '#b3001f', '#ff8a8a', .5); center(g, 14, '#ffd25c', '#7a3000'); }, // 5 merah
  g => { petalRing(g, 6, 120, 38, '#fff1c9', '#ff77c8'); petalRing(g, 6, 82, 22, '#ffffff', '#ffb1df', .52); center(g, 14, '#ffe58a', '#c2641a'); }, // 6 lili
  g => { petalRing(g, 14, 116, 25, '#d97a00', '#ffe14d'); center(g, 36, '#8a4b10', '#4a2204'); },              // 7 kuning
];
export const atlas = canvasTex(2048, 1024, g => FLOWERS.forEach((draw, i) => {
  g.save(); g.translate((i % 4) * 512 + 256, Math.floor(i / 4) * 512 + 256); g.scale(2, 2); draw(g); g.restore();
}));
