import type { components } from "@/lib/api/schema";
import { instansi, kategori, petisi } from "./data";

type S = components["schemas"];

/**
 * Data dummy tambahan untuk layar publik FE 1 (Beranda, Cari, Detail, Ditanggapi, Ditolak).
 * Dipisah dari data.ts supaya tidak bentrok dengan FE 2. Bentuk data mengikuti skema OpenAPI.
 * Gambar contoh disimpan di public/contoh (di API sungguhan berupa /api/v1/files/{id}).
 */

const k = (kode: string) => kategori.find((x) => x.kode === kode) ?? { kode, nama: kode };
const i = (kode: string, nama?: string) =>
  instansi.find((x) => x.kode === kode) ?? { kode, nama: nama ?? kode };

const NAMA_INSTANSI: Record<string, string> = {
  kemenag: "Kementerian Agama",
  bpom: "Badan Pengawas Obat dan Makanan",
  atrbpn: "Kementerian ATR/BPN",
  komdigi: "Kementerian Komunikasi dan Digital",
  polri: "Kepolisian Negara RI",
};

const GAMBAR: Record<string, string> = {
  "KWL-2026-000412": "/contoh/kios.jpg",
  "KWL-2026-000351": "/contoh/sampah.jpg",
  "KWL-2026-000405": "/contoh/bus.jpg",
  "KWL-2026-000399": "/contoh/mahasiswa.jpg",
};

const tambahan: S["RingkasanPetisiDto"][] = [
  {
    nomor: "KWL-2026-000405",
    judul: "Wajibkan halte berpeneduh di seluruh rute bus kota",
    status: "aktif",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    jumlah_dukungan: 9120,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-09-20T03:00:00Z",
    tanggal_tutup: "2027-03-20T16:59:59Z",
  },
  {
    nomor: "KWL-2026-000399",
    judul: "Perluas kuota KIP Kuliah untuk mahasiswa kampus swasta",
    status: "aktif",
    kategori: k("pendidikan"),
    instansi: i("kemdiktisaintek", "Kementerian Pendidikan Tinggi"),
    jumlah_dukungan: 7910,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    tanggal_aktif: "2026-07-27T03:00:00Z",
    tanggal_tutup: "2027-01-27T16:59:59Z",
  },
  ...(
    [
      [
        "000388",
        "Turunkan harga obat kronis di apotek mitra BPJS",
        "menunggu_tanggapan",
        "kesehatan",
        "kemenkes",
        12_480,
        "/contoh/kios.jpg",
        "2026-05-31",
      ],
      [
        "000372",
        "Tambah perjalanan KRL Rangkasbitung pada jam sibuk",
        "aktif",
        "transportasi",
        "kemenhub",
        6_102,
        "/contoh/bus.jpg",
        "2026-08-25",
      ],
      [
        "000366",
        "Hentikan penghapusan tenaga honorer guru madrasah",
        "menunggu_tanggapan",
        "pendidikan",
        "kemenag",
        15_877,
        "/contoh/mahasiswa.jpg",
        "2026-04-08",
      ],
      [
        "000359",
        "Wajibkan label gizi pada jajanan sekolah",
        "aktif",
        "kesehatan",
        "bpom",
        4_390,
        "/contoh/kios.jpg",
        "2026-09-01",
      ],
      [
        "000347",
        "Percepat sertifikat tanah warga terdampak jalan tol",
        "aktif",
        "layanan_publik",
        "atrbpn",
        3_208,
        null,
        "2026-09-07",
      ],
      [
        "000343",
        "Gratiskan legalisir ijazah secara daring",
        "aktif",
        "pendidikan",
        "kemendikdasmen",
        2_950,
        "/contoh/mahasiswa.jpg",
        "2026-09-13",
      ],
      [
        "000339",
        "Perketat pengawasan pinjaman daring ilegal",
        "ditanggapi",
        "layanan_publik",
        "komdigi",
        108_400,
        null,
        "2026-02-22",
      ],
      [
        "000325",
        "Sediakan air minum gratis di sekolah negeri",
        "aktif",
        "pendidikan",
        "kemendikdasmen",
        1_840,
        null,
        "2026-10-02",
      ],
      [
        "000312",
        "Perpanjang masa berlaku SIM menjadi 10 tahun",
        "aktif",
        "layanan_publik",
        "polri",
        5_560,
        "/contoh/bus.jpg",
        "2026-08-18",
      ],
    ] as const
  ).map(([nomor, judul, status, kat, ins, jumlah, gambar, aktif]): S["RingkasanPetisiDto"] => ({
    nomor: `KWL-2026-${nomor}`,
    judul,
    status,
    kategori: k(kat),
    instansi: i(ins, NAMA_INSTANSI[ins]),
    jumlah_dukungan: jumlah,
    dipertimbangkan_dpr: false,
    gambar_utama: gambar,
    tanggal_aktif: `${aktif}T03:00:00Z`,
    tanggal_tutup: new Date(new Date(`${aktif}T16:59:59Z`).getTime() + 182 * 86_400_000).toISOString(),
  })),
];

/** Semua petisi publik untuk mock FE 1: data bersama ditambah contoh di atas, lengkap dengan gambar. */
export const petisiPublik: S["RingkasanPetisiDto"][] = [...petisi, ...tambahan].map((p) => ({
  ...p,
  gambar_utama: p.gambar_utama ?? GAMBAR[p.nomor] ?? null,
}));

/** Beranda publik. Urutan "Sedang dikawal" mengikuti frame Figma (satu besar, tiga kecil). */
export const berandaPublik: S["BerandaDto"] = {
  sedang_dikawal: ["KWL-2026-000412", "KWL-2026-000405", "KWL-2026-000351", "KWL-2026-000399"]
    .map((n) => petisiPublik.find((p) => p.nomor === n)!)
    .concat(petisiPublik.filter((p) => p.status === "menunggu_tanggapan")),
  topik_ramai: [
    { kode: "ketenagakerjaan", nama: "Ketenagakerjaan", jumlah_dukungan: 18_420 },
    { kode: "kesehatan", nama: "Kesehatan", jumlah_dukungan: 12_090 },
    { kode: "transportasi", nama: "Transportasi", jumlah_dukungan: 9_310 },
    { kode: "pendidikan", nama: "Pendidikan", jumlah_dukungan: 7_002 },
  ],
};

/** Petisi yang sudah ditanggapi (GET /petitions/responded). Juga dipakai pita "Baru dijawab" di Beranda. */
export const petisiDitanggapi: S["ButirPetisiDitanggapiDto"][] = [
  {
    id: "0193a7f2-1000-7000-8000-000000000377",
    nomor: "KWL-2026-000377",
    judul: "Gratiskan pemeriksaan kesehatan jiwa di puskesmas",
    kategori: k("kesehatan"),
    instansi: i("kemenkes"),
    status: "ditanggapi",
    sikap: "ditindaklanjuti",
    jumlah_dukungan: 31_208,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    terbit_pada: "2026-11-25T03:00:00Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000362",
    nomor: "KWL-2026-000362",
    judul: "Turunkan harga obat kronis di apotek mitra BPJS",
    kategori: k("kesehatan"),
    instansi: i("kemenkes"),
    status: "ditanggapi",
    sikap: "dipertimbangkan",
    jumlah_dukungan: 18_744,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    terbit_pada: "2026-11-22T03:00:00Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000340",
    nomor: "KWL-2026-000340",
    judul: "Buka data kualitas udara per kecamatan",
    kategori: k("lingkungan"),
    instansi: i("klh"),
    status: "ditanggapi",
    sikap: "ditindaklanjuti",
    jumlah_dukungan: 12_380,
    dipertimbangkan_dpr: false,
    gambar_utama: "/contoh/sampah.jpg",
    terbit_pada: "2026-11-18T03:00:00Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000330",
    nomor: "KWL-2026-000330",
    judul: "Tambah kuota guru PPPK untuk sekolah di daerah 3T",
    kategori: k("pendidikan"),
    instansi: i("kemendikdasmen"),
    status: "dijadwalkan_dpr",
    sikap: "dipertimbangkan",
    jumlah_dukungan: 104_882,
    dipertimbangkan_dpr: true,
    gambar_utama: "/contoh/mahasiswa.jpg",
    terbit_pada: "2026-10-30T03:00:00Z",
  },
  {
    id: "0193a7f2-1000-7000-8000-000000000301",
    nomor: "KWL-2026-000301",
    judul: "Wajibkan helm SNI untuk pengemudi ojek daring",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    status: "ditanggapi",
    sikap: "ditolak",
    jumlah_dukungan: 10_514,
    dipertimbangkan_dpr: false,
    gambar_utama: "/contoh/bus.jpg",
    terbit_pada: "2026-10-12T03:00:00Z",
  },
];
