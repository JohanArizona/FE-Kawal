import type { components } from "@/lib/api/schema";
import { instansi, kategori } from "../data";

type S = components["schemas"];

/**
 * Data memori untuk mock panel Admin (pemilik: FE 2). Disimpan di globalThis supaya bertahan saat hot reload.
 * Bentuk tiap butir mengikuti skema OpenAPI.
 */

const HARI = 86_400_000;
const k = (kode: string) => kategori.find((x) => x.kode === kode)!;
const ins = (kode: string) => instansi.find((x) => x.kode === kode)!;
const id = (n: number) => `0193c000-0000-7000-8000-${String(n).padStart(12, "0")}`;

export type AntreanMock = S["ButirAntreanDto"] & {
  isi: string;
  pembuat: S["PembuatRingkasDto"];
  dibuat_pada: string;
};

function benihAntrean(): AntreanMock[] {
  const sekarang = Date.now();
  const data: [string, string, string, number, number][] = [
    ["Subsidi transportasi untuk penyandang disabilitas", "transportasi", "kemenhub", 6, 5],
    ["Wajibkan CCTV di seluruh halte bus kota", "transportasi", "kemenhub", 5, 7],
    ["Perpanjang masa berlaku SIM menjadi 10 tahun", "layanan_publik", "kemenpanrb", 4, 5],
    ["Gratiskan biaya tes bahasa Inggris untuk pelamar CPNS", "ketenagakerjaan", "kemenpanrb", 3, 9],
    ["Tambah dokter spesialis di RSUD perbatasan", "kesehatan", "kemenkes", 2, 6],
    ["Larang pembakaran sampah terbuka di permukiman", "lingkungan", "klh", 1, 5],
    ["Hapus syarat batas usia pada lowongan kerja swasta", "ketenagakerjaan", "kemnaker", 0.5, 8],
  ];
  return data.map(([judul, kat, inst, hari, pendukung], n) => ({
    id: id(400 + n),
    nomor: `KWL-2026-${String(466 + n).padStart(6, "0")}`,
    judul,
    isi:
      `${judul}. Kebijakan saat ini belum menjawab kebutuhan warga yang terdampak setiap hari.\n\n` +
      "Kami meminta instansi terkait menerbitkan aturan yang jelas, menetapkan tenggat pelaksanaan, dan melaporkan kemajuannya secara terbuka kepada publik.",
    kategori: k(kat),
    instansi: ins(inst),
    jumlah_pendukung_awal: pendukung,
    gambar_utama: null,
    waktu_menunggu: new Date(sekarang - hari * HARI).toISOString(),
    dibuat_pada: new Date(sekarang - (hari + 8) * HARI).toISOString(),
    pembuat: {
      nama: [
        "Dewi Lestari",
        "Agus Pratama",
        "Siti Rahma",
        "Bima Saputra",
        "Nur Aini",
        "Rizky Hidayat",
        "Maya Putri",
      ][n],
      kode_provinsi: "32",
      nama_provinsi: "Jawa Barat",
    },
  }));
}

function benihPengawasan(): S["ButirAntreanInstansiDto"][] {
  const sekarang = Date.now();
  const butir = (
    n: number,
    judul: string,
    inst: string,
    kat: string,
    status: string,
    sisa: number | null,
    dukungan: number,
    adaDraf = false,
  ): S["ButirAntreanInstansiDto"] => ({
    id: id(500 + n),
    nomor: `KWL-2026-${String(300 + n).padStart(6, "0")}`,
    judul,
    instansi: ins(inst),
    kategori: k(kat),
    status,
    jumlah_dukungan: dukungan,
    dipertimbangkan_dpr: dukungan >= 100_000,
    ada_draf: adaDraf,
    lewat_tenggat: status === "menunggu_tanggapan" && sisa !== null && sisa < 0,
    sisa_hari: sisa,
    tanggal_ambang: new Date(sekarang - (30 - (sisa ?? 0)) * HARI).toISOString(),
    tenggat_tanggapan: sisa === null ? null : new Date(sekarang + sisa * HARI).toISOString(),
  });
  return [
    butir(
      1,
      "Hentikan penghapusan tenaga honorer guru madrasah",
      "kemendikdasmen",
      "pendidikan",
      "menunggu_tanggapan",
      -9,
      15_220,
    ),
    butir(
      2,
      "Tetapkan harga eceran tertinggi gas elpiji 3 kg secara nasional",
      "kemenpanrb",
      "layanan_publik",
      "menunggu_tanggapan",
      -4,
      22_480,
      true,
    ),
    butir(
      3,
      "Wajibkan sertifikasi halal gratis bagi UMKM",
      "kemnaker",
      "ketenagakerjaan",
      "menunggu_tanggapan",
      -1,
      11_090,
    ),
    butir(
      4,
      "Perbanyak rute bus listrik di kota penyangga Jakarta",
      "kemenhub",
      "transportasi",
      "menunggu_tanggapan",
      3,
      12_450,
      true,
    ),
    butir(
      5,
      "Gratiskan pemeriksaan kesehatan jiwa di puskesmas",
      "kemenkes",
      "kesehatan",
      "menunggu_tanggapan",
      12,
      31_208,
    ),
    butir(
      6,
      "Tambah kuota guru PPPK untuk sekolah di daerah 3T",
      "kemendikdasmen",
      "pendidikan",
      "ditanggapi",
      null,
      104_882,
    ),
    butir(
      7,
      "Larang plastik sekali pakai di pasar tradisional",
      "klh",
      "lingkungan",
      "ditanggapi",
      null,
      18_300,
    ),
  ];
}

function benihKomentar(): S["ButirModerasiDto"][] {
  const sekarang = Date.now();
  const petisi = (n: number, judul: string) => ({
    id: id(500 + n),
    nomor: `KWL-2026-${String(300 + n).padStart(6, "0")}`,
    judul,
  });
  const butir = (
    n: number,
    isi: string,
    status: string,
    laporan: [string, number][],
    tambahan: Partial<S["ButirModerasiDto"]> = {},
  ): S["ButirModerasiDto"] => ({
    id: id(700 + n),
    induk_id: null,
    isi,
    status,
    penulis_nama: ["Budi S.", "Sari W.", "Andi P.", "Lina K.", "Fajar R.", "Tono M."][n % 6],
    penulis_provinsi: ["DKI Jakarta", "Jawa Tengah", "Sumatera Utara", "Bali", "Jawa Timur", "Banten"][n % 6],
    petisi: petisi(
      (n % 5) + 1,
      [
        "Hentikan penghapusan tenaga honorer guru madrasah",
        "Tetapkan harga eceran tertinggi gas elpiji 3 kg",
        "Wajibkan sertifikasi halal gratis bagi UMKM",
        "Perbanyak rute bus listrik di kota penyangga Jakarta",
        "Gratiskan pemeriksaan kesehatan jiwa di puskesmas",
      ][n % 5],
    ),
    jumlah_laporan: laporan.reduce((s, [, j]) => s + j, 0),
    rincian_alasan: laporan.map(([alasan, jumlah]) => ({ alasan, jumlah })),
    dibuat_pada: new Date(sekarang - (n + 1) * 3_600_000).toISOString(),
    disembunyikan_pada: null,
    dipulihkan_pada: null,
    alasan_sembunyi: null,
    catatan_sembunyi: null,
    ...tambahan,
  });
  return [
    butir(0, "Ini cuma pencitraan, semua pejabatnya maling!", "dilaporkan", [["fitnah_hoaks", 2]]),
    butir(
      1,
      "Promo pinjaman cepat cair tanpa jaminan, hubungi 0812xxxx sekarang juga",
      "disembunyikan_otomatis",
      [["spam_promosi", 3]],
      { disembunyikan_pada: new Date(sekarang - 1_800_000).toISOString() },
    ),
    butir(
      2,
      "Alamat rumah kepala dinasnya di Jl. Melati 12, datangi saja ramai-ramai",
      "disembunyikan_otomatis",
      [
        ["data_pribadi", 2],
        ["sara_kebencian", 1],
      ],
      { disembunyikan_pada: new Date(sekarang - 3_600_000).toISOString() },
    ),
    butir(3, "Saya tidak setuju, tapi petisi ini kurang data pendukung.", "dilaporkan", [
      ["di_luar_topik", 1],
    ]),
    butir(4, "Kelompok tertentu memang selalu bikin masalah di daerah kami.", "dilaporkan", [
      ["sara_kebencian", 2],
    ]),
    butir(
      5,
      "Komentar ini sudah dinilai melanggar aturan diskusi.",
      "disembunyikan",
      [["sara_kebencian", 4]],
      { alasan_sembunyi: "sara_kebencian", disembunyikan_pada: new Date(sekarang - 2 * HARI).toISOString() },
    ),
    butir(
      6,
      "Menurut saya data yang dipakai sudah usang, tapi tuntutannya masuk akal.",
      "tampil",
      [["di_luar_topik", 1]],
      { dipulihkan_pada: new Date(sekarang - HARI).toISOString() },
    ),
  ];
}

function benihPetugas(): S["ButirPetugasAdminDto"][] {
  const lalu = (hari: number) => new Date(Date.now() - hari * HARI).toISOString();
  const p = (
    n: number,
    nama: string,
    email: string,
    inst: string,
    status: string,
    hari: number,
  ): S["ButirPetugasAdminDto"] => ({
    id: id(800 + n),
    nama,
    email,
    instansi: ins(inst),
    status,
    dibuat_pada: lalu(hari),
    diubah_pada: lalu(Math.max(0, hari - 3)),
  });
  return [
    p(1, "Dimas Prasetyo", "petugas@kemnaker.go.id", "kemnaker", "aktif", 120),
    p(2, "Ratna Wulandari", "ratna.w@kemenkes.go.id", "kemenkes", "aktif", 90),
    p(3, "Hendra Gunawan", "hendra.g@kemenhub.go.id", "kemenhub", "aktif", 60),
    p(4, "Fitri Handayani", "fitri.h@kemendikdasmen.go.id", "kemendikdasmen", "belum_aktif", 2),
    p(5, "Yusuf Maulana", "yusuf.m@klh.go.id", "klh", "nonaktif", 200),
  ];
}

const g = globalThis as typeof globalThis & {
  __kawalAntrean?: AntreanMock[];
  __kawalPengawasan?: S["ButirAntreanInstansiDto"][];
  __kawalModerasi?: S["ButirModerasiDto"][];
  __kawalPetugas?: S["ButirPetugasAdminDto"][];
  __kawalAudit?: S["CatatanAuditDto"][];
};

export const antrean = (g.__kawalAntrean ??= benihAntrean());
export const pengawasan = (g.__kawalPengawasan ??= benihPengawasan());
export const moderasi = (g.__kawalModerasi ??= benihKomentar());
export const petugas = (g.__kawalPetugas ??= benihPetugas());
export const audit = (g.__kawalAudit ??= []);

/** Catat aksi Admin ke log audit mock. */
export function catatAudit(
  aksi: string,
  objek_jenis: string,
  objek_id: string,
  data: Record<string, unknown> = {},
) {
  audit.unshift({
    id: crypto.randomUUID(),
    aksi,
    objek_jenis,
    objek_id,
    // Skema menandai `data` sebagai objek tanpa properti tetap; isinya bebas (non-PII).
    data: data as S["CatatanAuditDto"]["data"],
    dibuat_pada: new Date().toISOString(),
    pelaku_id: "0193a7f2-0000-7000-8000-000000000002",
    peran: "admin",
    ip: "127.0.0.1",
  });
}

/** Paginasi kursor sederhana: kursor = indeks berikutnya. */
export function halamanKursor<T>(daftar: T[], query: URLSearchParams) {
  const batas = Math.min(50, Math.max(1, Number(query.get("limit") ?? 20) || 20));
  const mulai = Number(query.get("after") ?? 0) || 0;
  return {
    data: daftar.slice(mulai, mulai + batas),
    kursor_berikut: mulai + batas < daftar.length ? String(mulai + batas) : null,
  };
}
