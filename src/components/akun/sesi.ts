/**
 * Data sementara alur Daftar dan Masuk warga, disimpan di sessionStorage
 * (hilang saat tab ditutup, tidak pernah dikirim ke server sebagai cookie).
 * Foto KTP-el dan swafoto TIDAK pernah disimpan di sini.
 */

export type SesiDaftar = {
  id_pendaftaran: string;
  email: string;
  /** Batas 30 menit dari server (RFC 3339). */
  kedaluwarsa_pada: string;
  /** Tujuan setelah akun jadi, dari parameter `lanjut`. */
  lanjut?: string;
  /**
   * NIK dan nama yang diisi di langkah 1, dipakai pembaca KTP-el sebagai acuan supaya salah baca
   * satu-dua karakter tidak menggagalkan langkah 2. Hanya di sessionStorage tab ini (hilang saat tab
   * ditutup dan dihapus setelah pendaftaran selesai); server tetap mencocokkan sendiri.
   */
  nik?: string;
  nama?: string;
};

export type SesiMasuk = { email: string; lanjut?: string };

const KUNCI_DAFTAR = "kawal.daftar";
const KUNCI_MASUK = "kawal.masuk";

function baca<T>(kunci: string): T | null {
  try {
    const s = sessionStorage.getItem(kunci);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

/** Sesi pendaftaran yang masih berlaku, atau null bila tidak ada atau sudah lewat 30 menit. */
export function bacaSesiDaftar(): SesiDaftar | null {
  const s = baca<SesiDaftar>(KUNCI_DAFTAR);
  if (!s?.id_pendaftaran || !s.email) return null;
  if (new Date(s.kedaluwarsa_pada).getTime() <= Date.now()) {
    hapusSesiDaftar();
    return null;
  }
  return s;
}

export function simpanSesiDaftar(s: SesiDaftar) {
  sessionStorage.setItem(KUNCI_DAFTAR, JSON.stringify(s));
}

export function hapusSesiDaftar() {
  sessionStorage.removeItem(KUNCI_DAFTAR);
}

export function bacaSesiMasuk(): SesiMasuk | null {
  const s = baca<SesiMasuk>(KUNCI_MASUK);
  return s?.email ? s : null;
}

export function simpanSesiMasuk(s: SesiMasuk) {
  sessionStorage.setItem(KUNCI_MASUK, JSON.stringify(s));
}

export function hapusSesiMasuk() {
  sessionStorage.removeItem(KUNCI_MASUK);
}

/**
 * Parameter `lanjut` dari proxy hanya boleh berupa path di situs sendiri.
 * Menolak "//evil.com" dan "https://..." supaya tidak jadi celah open redirect.
 */
export function lanjutAman(lanjut: string | null | undefined): string | undefined {
  if (!lanjut || !lanjut.startsWith("/") || lanjut.startsWith("//") || lanjut.startsWith("/\\"))
    return undefined;
  return lanjut;
}

/** "rani.saraswati@email.com" -> "ra••••••@email.com" */
export function samarkanEmail(email: string) {
  const [nama, domain] = email.split("@");
  if (!domain) return email;
  return `${nama.slice(0, 2)}${"•".repeat(Math.max(3, Math.min(6, nama.length - 2)))}@${domain}`;
}
