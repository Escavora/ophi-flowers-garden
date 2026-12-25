// Percakapan singkat sebelum memilih siang atau malam.
import { SAPAAN } from './config.js';
import { $, CALM } from './utils.js';

const jeda = ms => new Promise(r => setTimeout(r, ms));

function gelembung(kelas, teks) {
  const el = document.createElement('p');
  el.className = kelas;
  el.textContent = teks;
  $('obrolan').append(el);
  return el;
}
async function ketik(teks) {
  const titik = gelembung('dia mengetik', '');
  titik.setAttribute('aria-hidden', 'true');
  titik.append(...[0, 1, 2].map(() => document.createElement('i')));
  await jeda(CALM ? 250 : Math.min(1100, 350 + teks.length * 18));
  titik.remove();
  gelembung('dia', teks);
}
// menunggu salah satu jawaban ditekan
function tanya(pilihan) {
  return new Promise(selesai => {
    const tombol = pilihan.map(teks => {
      const b = document.createElement('button');
      b.textContent = teks;
      b.onclick = () => {
        const pakaiKeyboard = b.matches(':focus-visible');
        $('balas').replaceChildren();
        gelembung('aku', teks);
        selesai(pakaiKeyboard);
      };
      return b;
    });
    $('balas').replaceChildren(...tombol);
  });
}
export function bukaJendela(tombol, versi) {
  const r = tombol.getBoundingClientRect();
  const tirai = document.createElement('div');
  tirai.id = 'buka'; tirai.className = versi; tirai.setAttribute('aria-hidden', 'true');
  document.body.append(tirai);
  const kecil = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 74px 74px 20px 20px)`;
  const besar = 'inset(0px 0px 0px 0px round 0px)';
  const buka = tirai.animate(CALM ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: kecil }, { clipPath: besar }],
    { duration: CALM ? 200 : 520, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards' });
  buka.finished.then(() => tirai.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 120, fill: 'forwards' }).finished)
    .then(() => tirai.remove());
}
export async function sapa() {
  let pakaiKeyboard = false;
  for (const { pesan, balas } of SAPAAN) {
    for (const teks of pesan) { await jeda(250); await ketik(teks); }
    if (balas) pakaiKeyboard = await tanya(balas);
  }
  $('pilih').hidden = false;
  if (pakaiKeyboard) $('bSiang').focus();
}
