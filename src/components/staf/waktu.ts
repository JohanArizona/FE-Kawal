/**
 * Alat bantu waktu untuk panel Admin (WIB). Dipisah dari komponen supaya render tetap murni.
 */
const ZONA = "Asia/Jakarta";
const HARI = 86_400_000;

/** "Minggu, 29 November 2026" */
export function hariIniPanjang(sekarang = new Date()) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(sekarang);
}

/** "10.32" (WIB) */
export function jamSekarang(sekarang = new Date()) {
  return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: ZONA }).format(
    sekarang,
  );
}

/** Jumlah hari penuh sejak waktu tertentu (0 bila kurang dari sehari). */
export function hariSejak(iso: string, sekarang = Date.now()) {
  return Math.max(0, Math.floor((sekarang - new Date(iso).getTime()) / HARI));
}

/** "6 hari" atau "kurang dari 1 hari" */
export function lamaMenunggu(iso: string) {
  const h = hariSejak(iso);
  return h === 0 ? "kurang dari 1 hari" : `${h} hari`;
}

/** Nomor ringkas untuk tabel: "KWL-2026-000466" -> "2026-000466" */
export const nomorRingkas = (nomor: string) => nomor.replace(/^KWL-/, "");
