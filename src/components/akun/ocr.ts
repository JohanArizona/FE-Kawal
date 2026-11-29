"use client";

/**
 * OCR KTP-el di peramban dengan Tesseract.js (bahasa Indonesia).
 * Dimuat dinamis supaya hanya diunduh di layar unggah KTP-el. Foto tidak dikirim ke server.
 */
export async function bacaTeks(gambar: HTMLCanvasElement | HTMLImageElement | Blob) {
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
  I: "1",
  l: "1",
  "|": "1",
  "!": "1",
  i: "1",
  Z: "2",
  z: "2",
  S: "5",
  s: "5",
  B: "8",
  b: "6",
  G: "6",
  T: "7",
  "?": "7",
  g: "9",
};

const keAngka = (s: string) =>
  s
    .split("")
    .map((c) => MIRIP_ANGKA[c] ?? c)
    .join("")
    .replace(/\D/g, "");

/**
 * Ambil NIK (16 digit) dan nama dari teks hasil OCR KTP-el.
 * Mencari baris berlabel "NIK" dan "Nama" lebih dulu, lalu jatuh ke deret 16 digit mana pun.
 */
export function uraiKtp(teks: string): { nik: string | null; nama: string | null } {
  const baris = teks
    .split(/\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  let nik: string | null = null;
  const barisNik = baris.find((b) => /^N[I1l|][KX]\b/i.test(b) || /\bNIK\b/i.test(b));
  if (barisNik) {
    const angka = keAngka(barisNik.replace(/^.*?N[I1l|][KX]/i, ""));
    if (angka.length >= 16) nik = angka.slice(0, 16);
  }
  if (!nik) {
    for (const b of baris) {
      const angka = keAngka(b.replace(/[\s.\-]/g, ""));
      const m = angka.match(/\d{16}/);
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
