import type { components } from "@/lib/api/schema";

type S = components["schemas"];

/**
 * Data dummy yang bentuknya mengikuti skema OpenAPI (tipe dari src/lib/api/schema.d.ts).
 * Kalau backend mengubah skema lalu tipe diperbarui (npm run api:types), TypeScript akan
 * menandai bagian sini yang perlu disesuaikan.
 */

export const kategori: S["KategoriDto"][] = [
  { kode: "pendidikan", nama: "Pendidikan" },
  { kode: "kesehatan", nama: "Kesehatan" },
  { kode: "transportasi", nama: "Transportasi" },
  { kode: "lingkungan", nama: "Lingkungan" },
  { kode: "ketenagakerjaan", nama: "Ketenagakerjaan" },
  { kode: "layanan_publik", nama: "Layanan Publik" },
];

export const instansi: S["InstansiDto"][] = [
  { kode: "kemnaker", nama: "Kementerian Ketenagakerjaan" },
  { kode: "kemendikdasmen", nama: "Kementerian Pendidikan Dasar dan Menengah" },
  { kode: "kemenkes", nama: "Kementerian Kesehatan" },
  { kode: "kemenhub", nama: "Kementerian Perhubungan" },
  { kode: "klh", nama: "Kementerian Lingkungan Hidup" },
  { kode: "kemenpanrb", nama: "Kementerian PANRB" },
];

const k = (kode: string) => kategori.find((x) => x.kode === kode)!;
const i = (kode: string) => instansi.find((x) => x.kode === kode)!;

export const petisi: S["RingkasanPetisiDto"][] = [
  {
    id: "0193a7f2-1000-7000-8000-000000000412",
    nomor: "KWL-2026-000412",
    judul: "Hapus syarat batas usia pada lowongan kerja",
    status: "aktif",
    kategori: k("ketenagakerjaan"),
    instansi: i("kemnaker"),
    jumlah_dukungan: 9874,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-08-12T03:00:00Z",
    tanggal_tutup: "2027-02-12T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000398",
    nomor: "KWL-2026-000398",
    judul: "Perbanyak rute bus listrik di kota penyangga Jakarta",
    status: "menunggu_tanggapan",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    jumlah_dukungan: 12450,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-07-02T03:00:00Z",
    tanggal_tutup: "2027-01-02T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000377",
    nomor: "KWL-2026-000377",
    judul: "Gratiskan pemeriksaan kesehatan jiwa di puskesmas",
    status: "ditanggapi",
    kategori: k("kesehatan"),
    instansi: i("kemenkes"),
    jumlah_dukungan: 31208,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-05-20T03:00:00Z",
    tanggal_tutup: "2026-11-20T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000351",
    nomor: "KWL-2026-000351",
    judul: "Larang pembakaran sampah terbuka di permukiman",
    status: "aktif",
    kategori: k("lingkungan"),
    instansi: i("klh"),
    jumlah_dukungan: 4310,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-09-01T03:00:00Z",
    tanggal_tutup: "2027-03-01T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000330",
    nomor: "KWL-2026-000330",
    judul: "Tambah kuota guru PPPK untuk sekolah di daerah 3T",
    status: "dijadwalkan_dpr",
    kategori: k("pendidikan"),
    instansi: i("kemendikdasmen"),
    jumlah_dukungan: 104_882,
    dipertimbangkan_dpr: true,
    gambar_utama: null,
    tanggal_aktif: "2026-03-10T03:00:00Z",
    tanggal_tutup: "2026-09-10T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000318",
    nomor: "KWL-2026-000318",
    judul: "Satu aplikasi untuk semua layanan kependudukan",
    status: "aktif",
    kategori: k("layanan_publik"),
    instansi: i("kemenpanrb"),
    jumlah_dukungan: 7120,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-08-25T03:00:00Z",
    tanggal_tutup: "2027-02-25T16:59:59Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000290",
    nomor: "KWL-2026-000290",
    judul: "Wajibkan trotoar ramah difabel di setiap proyek jalan baru",
    status: "ditutup",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    jumlah_dukungan: 2210,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-01-15T03:00:00Z",
    tanggal_tutup: "2026-07-15T16:59:59Z",
  },
];

export function detailPetisi(r: S["RingkasanPetisiDto"]): S["DetailPetisiDto"] {
  return {
    ...r,
    isi:
      "Banyak lowongan kerja di Indonesia mencantumkan batas usia maksimal yang tidak berkaitan dengan kemampuan kerja.\n\n" +
      "Kami meminta instansi terkait menerbitkan aturan yang melarang syarat usia yang tidak relevan dengan pekerjaan.",
    gambar: [],
    contoh_pertanyaan: [
      "Apa yang diminta petisi ini?",
      "Siapa yang harus menanggapi?",
      "Berapa dukungan yang dibutuhkan?",
    ],
    dukungan_saya: null,
    lewat_tenggat: false,
    og: {
      judul: r.judul,
      deskripsi: "Dukung petisi ini di Kawal.",
      gambar: null,
      jumlah_dukungan: r.jumlah_dukungan,
    },
    pembahasan_dpr: null,
    penolakan: null,
    sisa_hari: 41,
    tanggal_ambang: null,
    tenggat_tanggapan: null,
    tanggapan: [],
  };
}

export const statistik: S["StatistikDto"] = {
  petisi_aktif: 1284,
  petisi_ditanggapi: 312,
  petisi_publik: 2051,
  total_dukungan: 4_812_330,
};

export const beranda: S["BerandaDto"] = {
  sedang_dikawal: petisi.filter((p) => ["aktif", "menunggu_tanggapan"].includes(p.status)),
  topik_ramai: [
    { kode: "ketenagakerjaan", nama: "Ketenagakerjaan", jumlah_dukungan: 18_420 },
    { kode: "transportasi", nama: "Transportasi", jumlah_dukungan: 9_310 },
    { kode: "lingkungan", nama: "Lingkungan", jumlah_dukungan: 6_002 },
  ],
};

/** Profil untuk tiap peran dummy. Dipilih dari nilai cookie kawal_sesi=mock-<peran>. */
export const profil: Record<"warga" | "admin" | "petugas", S["ProfilDto"]> = {
  warga: {
    id: "0193a7f2-0000-7000-8000-000000000001",
    peran: "warga",
    nama: "Rani Saraswati",
    email: "rani@contoh.id",
    nik_tersamar: "3273••••••••0001",
    notifikasi_belum_dibaca: 3,
    instansi: null,
  },
  admin: {
    id: "0193a7f2-0000-7000-8000-000000000002",
    peran: "admin",
    nama: "Admin Kawal",
    email: "admin@kawal.site",
    nik_tersamar: null,
    notifikasi_belum_dibaca: 0,
    instansi: null,
  },
  petugas: {
    id: "0193a7f2-0000-7000-8000-000000000003",
    peran: "petugas",
    nama: "Dimas Prasetyo",
    email: "petugas@kemnaker.go.id",
    nik_tersamar: null,
    notifikasi_belum_dibaca: 0,
    instansi: i("kemnaker"),
  },
};
