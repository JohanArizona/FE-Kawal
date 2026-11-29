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
    gambar_utama: "/contoh/kios.jpg",
    ringkasan_tanggapan:
      "Mulai Januari 2027, pemeriksaan kesehatan jiwa dasar di puskesmas ditanggung penuh JKN. Kemenkes akan menerbitkan surat edaran dan melatih 4.000 tenaga kesehatan.",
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
    gambar_utama: "/gambar/hero-istana.jpg",
    ringkasan_tanggapan:
      "Kemenkes sedang mengkaji ulang formularium nasional bersama BPJS Kesehatan. Hasil kajian harga obat kronis diumumkan paling lambat Maret 2027.",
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
    ringkasan_tanggapan:
      "Data kualitas udara per kecamatan akan dibuka di portal ISPU mulai Desember 2026, diperbarui setiap jam dari 120 stasiun pemantau.",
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
    ringkasan_tanggapan:
      "Penambahan kuota guru PPPK di daerah 3T dibahas bersama Kemenpan-RB dan Komisi X DPR karena menyangkut anggaran tahun 2027.",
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
    ringkasan_tanggapan:
      "Kewajiban helm SNI sudah diatur dalam UU LLAJ. Kemenhub tidak menerbitkan aturan baru, tetapi meminta aplikator memperketat pemeriksaan mitra.",
    terbit_pada: "2026-10-12T03:00:00Z",
  },
];

const cari = (nomor: string) => petisiPublik.find((p) => p.nomor === nomor)!;
const jamLalu = (j: number) => new Date(Date.now() - j * 3_600_000).toISOString();

/**
 * Linimasa Beranda Warga (GET /me/feed). Jenis: petisi_baru, ambang_10000, tanggapan_terbit, perkembangan_didukung.
 * Waktu dibuat relatif terhadap saat server mock berjalan supaya "x jam lalu" tetap masuk akal.
 */
export function feedWarga(): S["ButirFeedWargaDto"][] {
  const ditanggapi = petisiDitanggapi.find((p) => p.nomor === "KWL-2026-000340")!;
  const dasar: S["ButirFeedWargaDto"][] = [
    { jenis: "ambang_10000", waktu: jamLalu(1), petisi: cari("KWL-2026-000388"), dukungan_saya: null },
    {
      jenis: "petisi_baru",
      waktu: jamLalu(3),
      petisi: cari("KWL-2026-000412"),
      dukungan_saya: null,
    },
    {
      jenis: "tanggapan_terbit",
      waktu: jamLalu(26),
      petisi: {
        nomor: ditanggapi.nomor,
        judul: ditanggapi.judul,
        status: ditanggapi.status,
        kategori: ditanggapi.kategori,
        instansi: ditanggapi.instansi,
        jumlah_dukungan: ditanggapi.jumlah_dukungan,
        dipertimbangkan_dpr: ditanggapi.dipertimbangkan_dpr,
        gambar_utama: null,
        tanggal_aktif: "2026-04-20T03:00:00Z",
        tanggal_tutup: "2026-10-20T16:59:59Z",
      },
      dukungan_saya: null,
    },
    {
      jenis: "perkembangan_didukung",
      waktu: jamLalu(5),
      petisi: cari("KWL-2026-000405"),
      dukungan_saya: { tanggal: "2026-10-02T04:00:00Z", terima_kabar: true },
    },
    { jenis: "petisi_baru", waktu: jamLalu(28), petisi: cari("KWL-2026-000399"), dukungan_saya: null },
  ];
  // Butir tambahan supaya gulir tanpa akhir (10 per halaman) bisa diuji.
  const lain = petisiPublik
    .filter((p) => !dasar.some((d) => d.petisi.nomor === p.nomor))
    .map((p, n): S["ButirFeedWargaDto"] => ({
      jenis:
        p.status === "aktif" ? "petisi_baru" : p.jumlah_dukungan >= 10_000 ? "ambang_10000" : "petisi_baru",
      waktu: jamLalu(30 + n * 9),
      petisi: p,
      dukungan_saya: null,
    }));
  return [...dasar, ...lain].sort((a, b) => b.waktu.localeCompare(a.waktu));
}

/** Petisi buatan warga dummy (GET /me/petitions), termasuk satu draf yang mengumpulkan pendukung awal. */
export const petisiSaya: S["PetisiSayaDto"][] = [
  {
    id: "0193a7f2-2000-7000-8000-000000000001",
    nomor: "KWL-2026-000412",
    judul: "Hapus syarat batas usia pada lowongan kerja",
    status: "aktif",
    kategori: k("ketenagakerjaan"),
    instansi: i("kemnaker"),
    jumlah_dukungan: 9874,
    jumlah_pendukung_awal: 5,
    dipertimbangkan_dpr: false,
    gambar_utama: "/contoh/kios.jpg",
    dibuat_pada: "2026-08-02T03:00:00Z",
    tanggal_aktif: "2026-08-12T03:00:00Z",
    tanggal_tutup: "2027-02-12T16:59:59Z",
    tautan_draf: null,
    penolakan: null,
  },
  {
    id: "0193a7f2-2000-7000-8000-000000000002",
    nomor: "KWL-2026-000483",
    judul: "Wajibkan ruang laktasi di stasiun KRL",
    status: "draf",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    jumlah_dukungan: 0,
    jumlah_pendukung_awal: 3,
    dipertimbangkan_dpr: false,
    gambar_utama: "/contoh/bus.jpg",
    dibuat_pada: new Date(Date.now() - 4 * 86_400_000).toISOString(),
    tanggal_aktif: null,
    tanggal_tutup: null,
    tautan_draf: "/d/contoh-token-draf",
    penolakan: null,
  },
  {
    id: "0193a7f2-2000-7000-8000-000000000003",
    nomor: "KWL-2026-000466",
    judul: "Subsidi transportasi untuk penyandang disabilitas",
    status: "menunggu_pemeriksaan",
    kategori: k("transportasi"),
    instansi: i("kemenhub"),
    jumlah_dukungan: 0,
    jumlah_pendukung_awal: 5,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    dibuat_pada: "2026-11-15T03:00:00Z",
    tanggal_aktif: null,
    tanggal_tutup: null,
    tautan_draf: null,
    penolakan: null,
  },
  {
    id: "0193a7f2-2000-7000-8000-000000000004",
    nomor: "KWL-2026-000441",
    judul: "Batas usia CPNS dinaikkan menjadi 40 tahun",
    status: "ditolak",
    kategori: k("ketenagakerjaan"),
    instansi: i("kemenpanrb"),
    jumlah_dukungan: 0,
    jumlah_pendukung_awal: 5,
    dipertimbangkan_dpr: false,
    gambar_utama: null,
    dibuat_pada: "2026-10-28T03:00:00Z",
    tanggal_aktif: null,
    tanggal_tutup: null,
    tautan_draf: null,
    penolakan: {
      alasan: ["duplikat"],
      alasan_teks: ["Sama dengan petisi yang sudah ada"],
      catatan: null,
    },
  },
];

/** Petisi yang didukung warga dummy (GET /me/supports). */
export const dukunganSaya: S["ButirDukunganSayaDto"][] = [
  "KWL-2026-000405",
  "KWL-2026-000377",
  "KWL-2026-000398",
  "KWL-2026-000351",
  "KWL-2026-000330",
  "KWL-2026-000318",
  "KWL-2026-000372",
  "KWL-2026-000359",
  "KWL-2026-000347",
  "KWL-2026-000343",
  "KWL-2026-000339",
  "KWL-2026-000325",
].map((nomor, n) => {
  const p = cari(nomor);
  return {
    petisi_id: `0193a7f2-3000-7000-8000-${String(n).padStart(12, "0")}`,
    petisi: p,
    tanggal_dukungan: new Date(Date.parse("2026-11-20T03:00:00Z") - n * 5 * 86_400_000).toISOString(),
    terima_kabar: n % 3 !== 0,
  };
});
