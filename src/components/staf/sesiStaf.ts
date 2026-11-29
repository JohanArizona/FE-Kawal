"use client";

/**
 * Data sementara masuk staf. Email disimpan di sessionStorage untuk halaman OTP.
 * Kata sandi HANYA disimpan di memori modul (hilang saat muat ulang) supaya "Kirim ulang kode"
 * bisa memanggil ulang /staff/login tanpa meminta sandi lagi selama pengguna tidak memuat ulang halaman.
 */
const KUNCI = "kawal.staf";
let sandiSementara: { email: string; sandi: string; sampai: number } | null = null;

export function simpanMasukStaf(email: string, sandi: string, lanjut?: string) {
  try {
    sessionStorage.setItem(KUNCI, JSON.stringify({ email, lanjut }));
  } catch {}
  sandiSementara = { email, sandi, sampai: Date.now() + 10 * 60_000 };
}

export function bacaMasukStaf(): { email: string; lanjut?: string } | null {
  try {
    const s = sessionStorage.getItem(KUNCI);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export function sandiUntuk(email: string) {
  if (!sandiSementara || sandiSementara.email !== email || sandiSementara.sampai < Date.now()) return null;
  return sandiSementara.sandi;
}

export function hapusMasukStaf() {
  sandiSementara = null;
  try {
    sessionStorage.removeItem(KUNCI);
  } catch {}
}

/** Sandi staf: minimal 12 karakter, memuat huruf dan angka. */
export function periksaSandi(sandi: string) {
  if (sandi.length < 12) return "Kata sandi minimal 12 karakter.";
  if (!/[A-Za-z]/.test(sandi) || !/\d/.test(sandi)) return "Kata sandi harus memuat huruf dan angka.";
  return undefined;
}
