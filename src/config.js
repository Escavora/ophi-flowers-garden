// Semua yang biasa diubah ada di file ini.
export const NAMA = 'Opi';        // ditulis dari bunga di taman dan di gambar akhir
export const LIFT = 7.5;          // detik saat taman terangkat
export const AWAKE = 14.3;        // matahari / bulan "bangun"
export const AIR = 6;             // tinggi permukaan air di adegan akhir
export const VERSI = {
  siang: {
    lagu: 'audio/siang.mp3',
    langit: 0x1f74d0, cakrawala: 0xffc896, tanah: 0x5b8f3a, rumput: [2.4, 2.8, 1.3],
    tepi: [7], isi: [1, 5, 2, 1], luar: [7, 1, 6, 0, 2],
    kupu: [0xffb81f, 0xff7a2f, 0xffffff, 0xff4f7d, 0xffe15a], nada: [72, 76, 79],
  },
  malam: {
    lagu: 'audio/malam.mp3',
    langit: 0x060420, cakrawala: 0x2a1c6b, tanah: 0x0b2118, rumput: [1, 1, 1],
    tepi: [0], isi: [3, 4, 2, 3, 4], luar: [0, 3, 4, 6],
    kupu: [0x55aaff, 0xb368ff, 0x9fd8ff, 0xffffff, 0x40e8c0], nada: [77, 80, 84],
  },
};

// Percakapan di layar awal. `pesan` diketik satu per satu, `balas` jadi tombol jawaban.
// Langkah terakhir tidak perlu `balas`: di situ muncul tombol Siang dan Malam.
export const SAPAAN = [
  { pesan: [`Hai, ${NAMA}.`, 'Aku nanam sesuatu buat kamu.'], balas: ['Apa tuh?', 'Mana?'] },
  { pesan: ['Taman bunga. Mau lihat waktu siang atau malam?'] },
];

// Pesan yang terbuka saat kupu-kupu emas ditangkap. Situsnya publik, jangan terlalu pribadi.
export const PESAN_RAHASIA = 'Yeayy, kamu nemu kupu-kupu emasnya';
