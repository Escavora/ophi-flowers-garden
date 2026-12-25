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
export async function sapa() {
  let pakaiKeyboard = false;
  for (const { pesan, balas } of SAPAAN) {
    for (const teks of pesan) { await jeda(250); await ketik(teks); }
    if (balas) pakaiKeyboard = await tanya(balas);
  }
  $('pilih').hidden = false;
  if (pakaiKeyboard) $('bSiang').focus();
}
