/**
 * Kode alasan penolakan petisi (Dokumentasi Integrasi bagian 7) dan teksnya.
 * Teks sama dengan panel "Petisi akan ditolak bila" di SCR-W08 dan pilihan alasan di SCR-A05.
 * Bila API sudah mengirim `alasan_teks`, pakai itu. Peta ini untuk respons yang hanya memuat kode.
 */
export const ALASAN_TOLAK = {
  serupa: "Sama dengan petisi yang sudah ada",
  tidak_jelas: "Tidak meminta tindakan yang jelas",
  bukan_wewenang: "Bukan wewenang pemerintah pusat",
  pengadilan: "Menyangkut perkara di pengadilan",
  nama_pegawai: "Menyebut nama pegawai selain pimpinan",
  sara_fitnah: "Mengandung SARA, ujaran kebencian, atau fitnah",
  hoaks: "Memuat informasi bohong atau hoaks",
} as const;

export type AlasanTolak = keyof typeof ALASAN_TOLAK;

export const teksAlasan = (kode: string) => (ALASAN_TOLAK as Record<string, string>)[kode] ?? kode;
