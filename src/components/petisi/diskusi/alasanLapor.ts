/** Kode alasan laporan komentar (Dokumentasi Integrasi bagian 7) dan teks tampilnya (MOD-10, MOD-12, SCR-A10). */
export const ALASAN_LAPOR = [
  { value: "sara_kebencian", label: "Ujaran kebencian atau SARA" },
  { value: "fitnah_hoaks", label: "Fitnah atau informasi bohong" },
  { value: "spam_promosi", label: "Spam atau promosi" },
  { value: "data_pribadi", label: "Membuka data pribadi orang lain" },
  { value: "di_luar_topik", label: "Di luar topik petisi" },
];

export const teksAlasanLapor = (kode: string) => ALASAN_LAPOR.find((a) => a.value === kode)?.label ?? kode;
