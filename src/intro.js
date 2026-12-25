// Percakapan singkat sebelum memilih siang atau malam.
import { SAPAAN } from './config.js';
import { $, CALM } from './utils.js';
import { atlas } from './textures/atlas.js';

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
// kenop geser: bunga matahari di sisi siang, bunga ungu di sisi malam
function potong(jenis) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  c.getContext('2d').drawImage(atlas.image, (jenis % 4) * 512, Math.floor(jenis / 4) * 512, 512, 512, 0, 0, 256, 256);
  return `url(${c.toDataURL()})`;
}
// `pilih` dipanggil sekali, saat bunga dilepas cukup jauh ke salah satu sisi
export function pasangGeser(pilih) {
  const geser = $('geser'), bunga = [potong(7), potong(3)];
  const gambar = () => {
    geser.style.setProperty('--bunga', bunga[geser.value > 0 ? 1 : 0]);
    geser.style.setProperty('--putar', `${geser.value * 1.8}deg`);
  };
  gambar();
  let pakaiTombol = false;
  geser.onkeydown = () => { pakaiTombol = true; };
  geser.onpointerdown = () => { pakaiTombol = false; };
  geser.oninput = gambar;
  geser.onchange = () => {
    if (Math.abs(geser.value) < 60) {                 // belum cukup jauh: kembali ke tengah
      if (!pakaiTombol) { geser.value = 0; gambar(); }  // tombol panah maju bertahap
      return;
    }
    const versi = geser.value < 0 ? 'siang' : 'malam';
    geser.value = versi === 'siang' ? -100 : 100; gambar();
    geser.disabled = true;
    pilih(versi);
  };
}
export async function sapa() {
  let pakaiKeyboard = false;
  for (const { pesan, balas } of SAPAAN) {
    for (const teks of pesan) { await jeda(250); await ketik(teks); }
    if (balas) pakaiKeyboard = await tanya(balas);
  }
  $('pilih').hidden = false;
  if (pakaiKeyboard) $('geser').focus();
}
