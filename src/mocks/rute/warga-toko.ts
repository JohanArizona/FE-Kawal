import type { components } from "@/lib/api/schema";
import { instansi, kategori } from "../data";

type S = components["schemas"];

/**
 * Penyimpanan memori untuk mock area warga (pemilik: FE 2): petisi buatan warga dummy dan pendukung awalnya.
 * Disimpan di globalThis supaya bertahan saat hot reload, hilang saat server dev dimulai ulang.
 */

export type PetisiSayaMock = S["PetisiSayaDto"] & {
  isi: string;
  token_draf: string;
  kedaluwarsa_pada: string;
  /** Jumlah pendukung awal dari warga lain (selain dummy yang sedang masuk). */
  pendukung_awal_lain: number;
};

const SITUS = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kawal.site";
const HARI = 86_400_000;

export const tokenAcak = () => crypto.randomUUID().replace(/-/g, "");
export const tautanDraf = (token: string) => `${SITUS}/d/${token}`;

const k = (kode: string) => kategori.find((x) => x.kode === kode)!;
const i = (kode: string) => instansi.find((x) => x.kode === kode)!;

function benih(): PetisiSayaMock[] {
  const sekarang = Date.now();
  const iso = (selisihHari: number) => new Date(sekarang + selisihHari * HARI).toISOString();
  const tDraf = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
  const tMenunggu = "0f9e8d7c6b5a49382716f5e4d3c2b1a0";
  return [
    {
      id: "0193b000-0000-7000-8000-000000000101",
      nomor: "KWL-2026-000455",
      judul: "Sediakan ruang laktasi di setiap stasiun KRL",
      isi: "Banyak ibu menyusui yang bepergian dengan KRL tidak menemukan ruang laktasi yang layak di stasiun. Kami meminta Kementerian Perhubungan mewajibkan ruang laktasi di setiap stasiun KRL.",
      status: "draf",
      kategori: k("transportasi"),
      instansi: i("kemenhub"),
      jumlah_dukungan: 0,
      jumlah_pendukung_awal: 2,
      pendukung_awal_lain: 2,
      dipertimbangkan_dpr: false,
      gambar_utama: null,
      dibuat_pada: iso(-3),
      tanggal_aktif: null,
      tanggal_tutup: null,
      penolakan: null,
      token_draf: tDraf,
      tautan_draf: tautanDraf(tDraf),
      kedaluwarsa_pada: iso(27),
    },
    {
      id: "0193b000-0000-7000-8000-000000000102",
      nomor: "KWL-2026-000441",
      judul: "Perpanjang jam layanan puskesmas sampai malam",
      isi: "Pekerja yang pulang sore kesulitan berobat ke puskesmas yang tutup pukul 14.00. Kami meminta Kementerian Kesehatan memperpanjang jam layanan puskesmas sampai pukul 20.00.",
      status: "menunggu_pemeriksaan",
      kategori: k("kesehatan"),
      instansi: i("kemenkes"),
      jumlah_dukungan: 0,
      jumlah_pendukung_awal: 5,
      pendukung_awal_lain: 5,
      dipertimbangkan_dpr: false,
      gambar_utama: null,
      dibuat_pada: iso(-9),
      tanggal_aktif: null,
      tanggal_tutup: null,
      penolakan: null,
      token_draf: tMenunggu,
      tautan_draf: tautanDraf(tMenunggu),
      kedaluwarsa_pada: iso(21),
    },
    {
      id: "0193b000-0000-7000-8000-000000000103",
      nomor: "KWL-2026-000402",
      judul: "Turunkan harga tiket pesawat domestik",
      isi: "Harga tiket pesawat domestik terlalu mahal.",
      status: "ditolak",
      kategori: k("transportasi"),
      instansi: i("kemenhub"),
      jumlah_dukungan: 0,
      jumlah_pendukung_awal: 6,
      pendukung_awal_lain: 6,
      dipertimbangkan_dpr: false,
      gambar_utama: null,
      dibuat_pada: iso(-40),
      tanggal_aktif: null,
      tanggal_tutup: null,
      penolakan: {
        alasan: ["tidak_jelas"],
        alasan_teks: ["Tidak meminta tindakan yang jelas"],
        catatan: "Sebutkan tindakan yang diminta, misalnya batas atas tarif untuk rute tertentu.",
      },
      token_draf: tokenAcak(),
      tautan_draf: null,
      kedaluwarsa_pada: iso(-10),
    },
    {
      id: "0193b000-0000-7000-8000-000000000104",
      nomor: "KWL-2026-000318",
      judul: "Satu aplikasi untuk semua layanan kependudukan",
      isi: "Warga harus memasang banyak aplikasi berbeda untuk mengurus dokumen kependudukan.",
      status: "aktif",
      kategori: k("layanan_publik"),
      instansi: i("kemenpanrb"),
      jumlah_dukungan: 7120,
      jumlah_pendukung_awal: 5,
      pendukung_awal_lain: 5,
      dipertimbangkan_dpr: false,
      gambar_utama: null,
      dibuat_pada: iso(-100),
      tanggal_aktif: "2026-08-25T03:00:00Z",
      tanggal_tutup: "2027-02-25T16:59:59Z",
      penolakan: null,
      token_draf: tokenAcak(),
      tautan_draf: null,
      kedaluwarsa_pada: iso(-70),
    },
  ];
}

const g = globalThis as typeof globalThis & {
  __kawalPetisiSaya?: PetisiSayaMock[];
  /** token draf -> sudah didukung awal oleh warga dummy */
  __kawalDukungAwal?: Set<string>;
};

export const petisiSaya = (g.__kawalPetisiSaya ??= benih());
export const dukungAwalSaya = (g.__kawalDukungAwal ??= new Set());

/** Bentuk publik PetisiSayaDto tanpa isian bantu mock. */
export function keDto({
  isi,
  token_draf,
  kedaluwarsa_pada,
  pendukung_awal_lain,
  ...dto
}: PetisiSayaMock): S["PetisiSayaDto"] {
  void [isi, token_draf, kedaluwarsa_pada, pendukung_awal_lain];
  return dto;
}
