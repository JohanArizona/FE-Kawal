/**
 * Status petisi dari API (lihat Dokumentasi Integrasi bagian 7) beserta label tampilan
 * sesuai komponen "Status Tag" di Figma.
 */
export const STATUS_PETISI = {
  draf: "Draf",
  menunggu_pemeriksaan: "Menunggu Pemeriksaan",
  ditolak: "Ditolak",
  aktif: "Aktif",
  ditutup: "Ditutup",
  menunggu_tanggapan: "Menunggu Tanggapan",
  ditanggapi: "Ditanggapi",
  dijadwalkan_dpr: "Dijadwalkan DPR",
  tidak_dibahas: "Tidak Dibahas",
  selesai: "Selesai",
} as const;

export type StatusPetisi = keyof typeof STATUS_PETISI;

/** Sikap tanggapan instansi. */
export const SIKAP_TANGGAPAN = {
  ditindaklanjuti: "Ditindaklanjuti",
  dipertimbangkan: "Dipertimbangkan",
  ditolak: "Ditolak",
} as const;

export type SikapTanggapan = keyof typeof SIKAP_TANGGAPAN;

/** Nilai tambahan yang tampil sebagai Status Tag khusus. */
export type LabelKhusus = "lewat_tenggat" | "dipertimbangkan_dpr";

export type Peran = "warga" | "admin" | "petugas";
