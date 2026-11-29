"use client";

/**
 * OCR KTP-el di peramban dengan Tesseract.js (bahasa Indonesia).
 * Dimuat dinamis supaya hanya diunduh di layar unggah KTP-el. Foto tidak dikirim ke server.
 *
 * KTP-el asli berlatar biru kehijauan bergaris halus dan sering difoto dengan pantulan cahaya,
 * jadi satu kali baca sering salah satu-dua angka. bacaKtp() membaca bertahap:
 *  1. gambar abu-abu biasa (teks lengkap untuk NIK dan nama),
 *  2. kanal biru yang diperbesar lalu dibuat hitam-putih dengan ambang setempat (latar, pola biru,
 *     dan pantulan cahaya menjadi putih),
 *  3. khusus angka pada gambar tahap 2 untuk mencari deret 16 digit.
 * Bila NIK/nama dari langkah 1 pendaftaran tersedia, hasil yang beda paling banyak 2 karakter
 * dianggap sama. Server tetap mencocokkan sendiri (OCR_TIDAK_COCOK).
 */

type Pekerja = Awaited<ReturnType<typeof import("tesseract.js").createWorker>>;
type Sumber = HTMLCanvasElement | HTMLImageElement | Blob;

/** Satu kali baca teks (dipertahankan untuk pemakai lama). */
export async function bacaTeks(gambar: Sumber) {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("ind");
  try {
    const { data } = await worker.recognize(gambar);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

/** Huruf yang sering tertukar dengan angka saat OCR membaca deretan NIK. */
const MIRIP_ANGKA: Record<string, string> = {
  O: "0",
  o: "0",
  D: "0",
  Q: "0",
  U: "0",
  I: "1",
  l: "1",
  "|": "1",
  "!": "1",
  i: "1",
  L: "1",
  Z: "2",
  z: "2",
  S: "5",
  s: "5",
  $: "5",
  A: "4",
  B: "8",
  "&": "8",
  b: "6",
  G: "6",
  T: "7",
  "?": "7",
  g: "9",
  q: "9",
};

const keAngka = (s: string) =>
  s
    .split("")
    .map((c) => MIRIP_ANGKA[c] ?? c)
    .join("")
    .replace(/\D/g, "");

const barisDari = (teks: string) =>
  teks
    .split(/\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

const POLA_LABEL_NIK = /^N[I1l|][KX]\b|\bNIK\b/i;

/**
 * Ambil NIK (16 digit) dan nama dari teks hasil OCR KTP-el.
 * Mencari baris berlabel "NIK" dan "Nama" lebih dulu (angka boleh di baris berikutnya),
 * lalu jatuh ke deret 16 digit mana pun.
 */
export function uraiKtp(teks: string): { nik: string | null; nama: string | null } {
  const baris = barisDari(teks);

  let nik: string | null = null;
  const i = baris.findIndex((b) => POLA_LABEL_NIK.test(b));
  if (i >= 0) {
    // Angka NIK kadang terbaca di baris yang sama atau baris sesudah label.
    for (const b of [baris[i].replace(/^.*?N[I1l|][KX]/i, ""), baris[i + 1] ?? ""]) {
      const angka = keAngka(b);
      if (angka.length >= 16) {
        nik = angka.slice(0, 16);
        break;
      }
    }
  }
  if (!nik) {
    for (const b of baris) {
      const m = keAngka(b.replace(/[\s.\-]/g, "")).match(/\d{16}/);
      if (m) {
        nik = m[0];
        break;
      }
    }
  }

  let nama: string | null = null;
  const barisNama = baris.find((b) => /^nama\b/i.test(b));
  if (barisNama) {
    const bersih = barisNama
      .replace(/^nama\s*[:;.\-]?\s*/i, "")
      .replace(/[^A-Za-z.,'\s-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (bersih.length >= 2) nama = bersih.toUpperCase();
  }

  return { nik, nama };
}

/** Semua kandidat deret angka 14 sampai 18 digit dari teks (untuk dibandingkan dengan NIK acuan). */
function kandidatNik(teks: string): string[] {
  const hasil = new Set<string>();
  for (const b of barisDari(teks)) {
    const angka = keAngka(b.replace(/^.*?N[I1l|][KX]/i, ""));
    if (angka.length < 14) continue;
    if (angka.length <= 18) hasil.add(angka);
    for (let i = 0; i + 16 <= angka.length; i++) hasil.add(angka.slice(i, i + 16));
  }
  return [...hasil];
}

/** Jarak edit Levenshtein, cukup untuk string pendek seperti NIK dan nama. */
function jarak(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array<number>(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

const hurufSaja = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, "");

/** NIK acuan dianggap terbaca bila ada kandidat yang beda paling banyak 2 karakter. */
function cocokkanNik(teks: string, acuan?: string) {
  if (!acuan || !/^\d{16}$/.test(acuan)) return false;
  return kandidatNik(teks).some((k) => jarak(k, acuan) <= 2);
}

/**
 * Nama acuan dianggap terbaca bila setiap katanya (minimal 3 huruf) muncul di teks
 * dengan paling banyak 1 karakter berbeda. Spasi yang hilang saat OCR tidak berpengaruh.
 */
function cocokkanNama(teks: string, acuan?: string) {
  if (!acuan) return false;
  const kata = acuan
    .toUpperCase()
    .split(/\s+/)
    .map(hurufSaja)
    .filter((k) => k.length >= 3);
  if (!kata.length) return false;
  const isi = hurufSaja(teks);
  return kata.every((k) => {
    if (isi.includes(k)) return true;
    for (let i = 0; i + k.length <= isi.length; i++)
      if (jarak(isi.slice(i, i + k.length), k) <= 1) return true;
    return false;
  });
}

/**
 * Siapkan foto untuk OCR: perkecil sisi terpanjang ke 1600px dan ubah ke abu-abu.
 * Foto kamera ponsel bisa 4000px lebih dan membuat OCR lambat tanpa menambah akurasi.
 */
export function siapkanGambar(img: HTMLImageElement, sisiMaks = 1600) {
  const skala = Math.min(1, sisiMaks / Math.max(img.naturalWidth, img.naturalHeight));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(img.naturalWidth * skala);
  kanvas.height = Math.round(img.naturalHeight * skala);
  const ctx = kanvas.getContext("2d");
  if (!ctx) return kanvas;
  ctx.filter = "grayscale(1) contrast(1.2)";
  ctx.drawImage(img, 0, 0, kanvas.width, kanvas.height);
  return kanvas;
}

/**
 * Versi untuk KTP-el berlatar biru: ambil kanal biru (latar dan pola biru menjadi terang, teks hitam
 * tetap gelap), perbesar foto yang kecil, lalu ubah ke hitam-putih dengan ambang adaptif.
 */
export function siapkanGambarBiru(img: HTMLImageElement, sisiTarget = 2200) {
  const sisi = Math.max(img.naturalWidth, img.naturalHeight);
  const skala = Math.min(2, sisiTarget / sisi);
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(img.naturalWidth * skala);
  kanvas.height = Math.round(img.naturalHeight * skala);
  const ctx = kanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return kanvas;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, kanvas.width, kanvas.height);
  const data = ctx.getImageData(0, 0, kanvas.width, kanvas.height);
  const px = data.data;
  const w = kanvas.width;
  const h = kanvas.height;
  // Kanal biru dicampur sedikit hijau supaya teks merah/oranye tidak hilang.
  const nilai = new Float64Array(w * h);
  for (let i = 0, j = 0; i < px.length; i += 4, j++) nilai[j] = px[i + 2] * 0.7 + px[i + 1] * 0.3;

  // Ambang adaptif Bradley: piksel hitam bila lebih gelap 15% dari rata-rata sekitarnya.
  // Tahan terhadap pantulan cahaya dan bayangan karena ambangnya mengikuti terang setempat.
  const integral = new Float64Array((w + 1) * (h + 1));
  for (let y = 1; y <= h; y++) {
    let baris = 0;
    for (let x = 1; x <= w; x++) {
      baris += nilai[(y - 1) * w + (x - 1)];
      integral[y * (w + 1) + x] = integral[(y - 1) * (w + 1) + x] + baris;
    }
  }
  const r = Math.max(8, Math.round(w / 32));
  for (let y = 0; y < h; y++) {
    const y1 = Math.max(0, y - r);
    const y2 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x1 = Math.max(0, x - r);
      const x2 = Math.min(w, x + r + 1);
      const luas = (x2 - x1) * (y2 - y1);
      const jumlah =
        integral[y2 * (w + 1) + x2] -
        integral[y1 * (w + 1) + x2] -
        integral[y2 * (w + 1) + x1] +
        integral[y1 * (w + 1) + x1];
      const v = nilai[y * w + x] * luas <= jumlah * 0.85 ? 0 : 255;
      const i = (y * w + x) * 4;
      px[i] = px[i + 1] = px[i + 2] = v;
    }
  }
  ctx.putImageData(data, 0, 0);
  return kanvas;
}

/**
 * Baca NIK dan nama dari foto KTP-el secara bertahap dan berhenti begitu keduanya terbaca.
 * `acuan` adalah NIK dan nama dari langkah 1; `lapor` menerima teks status untuk ditampilkan.
 */
export async function bacaKtp(
  img: HTMLImageElement,
  acuan: { nik?: string; nama?: string } = {},
  lapor?: (status: string) => void,
): Promise<{ nik: string | null; nama: string | null }> {
  const { createWorker, PSM } = await import("tesseract.js");
  const worker: Pekerja = await createWorker("ind");
  // Teks bebas (tahap 1 dan 2) boleh diurai apa adanya. Teks khusus angka (tahap 3) hanya dipakai
  // untuk dicocokkan dengan NIK acuan, karena deret angka acak di sana mudah terbaca sebagai NIK palsu.
  const semuaTeks: string[] = [];
  const teksAngka: string[] = [];
  let nik: string | null = null;
  let nama: string | null = null;

  const nilai = () => {
    const teks = [...semuaTeks, ...teksAngka].join("\n");
    if (acuan.nik && nik !== acuan.nik && cocokkanNik(teks, acuan.nik)) nik = acuan.nik;
    if (!nama && acuan.nama && cocokkanNama(semuaTeks.join("\n"), acuan.nama))
      nama = acuan.nama.toUpperCase();
    for (const t of semuaTeks) {
      const u = uraiKtp(t);
      nik ??= u.nik;
      nama ??= u.nama;
    }
    // Selesai bila keduanya terbaca; bila ada NIK acuan, lanjut membaca selama hasilnya belum sama.
    return !!nik && !!nama && (!acuan.nik || nik === acuan.nik);
  };

  try {
    const { data: d1 } = await worker.recognize(siapkanGambar(img));
    semuaTeks.push(d1.text);
    if (nilai()) return { nik, nama };

    lapor?.("Membaca ulang dengan gambar yang dipertajam…");
    const biru = siapkanGambarBiru(img);
    const { data: d2 } = await worker.recognize(biru);
    semuaTeks.push(d2.text);
    if (nilai()) return { nik, nama };

    if (!nik || (acuan.nik && nik !== acuan.nik)) {
      lapor?.("Mencari deret NIK…");
      await worker.setParameters({
        tessedit_char_whitelist: "0123456789",
        tessedit_pageseg_mode: PSM.SPARSE_TEXT,
      });
      const { data: d3 } = await worker.recognize(biru);
      teksAngka.push(d3.text);
      nilai();
    }
    return { nik, nama };
  } finally {
    await worker.terminate();
  }
}
