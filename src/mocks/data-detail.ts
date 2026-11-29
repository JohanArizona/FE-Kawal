import type { components } from "@/lib/api/schema";
import { instansi, kategori } from "./data";
import { petisiDitanggapi, petisiPublik } from "./data-publik";

type S = components["schemas"];

/**
 * Data dummy Detail Petisi (SCR-G03/W06/W06b/G07) dan Petisi Ditolak (SCR-G06). Pemilik: FE 1.
 * Variasi keadaan:
 *  - KWL-2026-000412 aktif (Guest/Warga belum mendukung)
 *  - KWL-2026-000405 aktif, warga dummy sudah mendukung (W06b)
 *  - KWL-2026-000388 menunggu tanggapan, KWL-2026-000366 lewat tenggat
 *  - KWL-2026-000377 ditanggapi dengan tanggapan + riwayat
 *  - KWL-2026-000330 dijadwalkan DPR, KWL-2026-000290 ditutup
 *  - KWL-2026-000587 ditolak dengan petisi serupa (G07)
 */

const k = (kode: string) => kategori.find((x) => x.kode === kode) ?? { kode, nama: kode };
const i = (kode: string, nama?: string) =>
  instansi.find((x) => x.kode === kode) ?? { kode, nama: nama ?? kode };

/** Petisi ditolak (GET /petitions/rejected) beserta data tambahan untuk detail G07. */
export const petisiDitolak: (S["ButirPetisiDitolakDto"] & {
  kategori: S["KategoriDto"];
  instansi: S["InstansiDto"];
  serupa?: string;
  catatan?: string;
  dibuat: string;
})[] = [
  {
    id: "0193a7f2-4000-7000-8000-000000000587",
    nomor: "KWL-2026-000587",
    judul: "Turunkan tarif listrik untuk semua rumah tangga",
    tanggal_ditolak: "2026-11-08T03:00:00Z",
    alasan: ["duplikat"],
    alasan_teks: ["Sama dengan petisi yang sudah ada"],
    gambar_utama: "/gambar/hero-istana.jpg",
    kategori: { kode: "energi", nama: "Energi" },
    instansi: { kode: "esdm", nama: "Kementerian Energi dan Sumber Daya Mineral" },
    serupa: "KWL-2026-000318",
    catatan:
      "Petisi dengan tuntutan serupa sudah aktif dan sedang mengumpulkan dukungan. Silakan dukung petisi tersebut agar dukungan warga tidak terpecah.",
    dibuat: "2026-11-01T03:00:00Z",
  },
  {
    id: "0193a7f2-4000-7000-8000-000000000441",
    nomor: "KWL-2026-000441",
    judul: "Batas usia CPNS dinaikkan menjadi 40 tahun",
    tanggal_ditolak: "2026-11-01T03:00:00Z",
    alasan: ["tidak_jelas"],
    alasan_teks: ["Tidak meminta tindakan yang jelas"],
    gambar_utama: "/contoh/mahasiswa.jpg",
    kategori: k("ketenagakerjaan"),
    instansi: i("kemenpanrb"),
    dibuat: "2026-10-28T03:00:00Z",
  },
  {
    id: "0193a7f2-4000-7000-8000-000000000429",
    nomor: "KWL-2026-000429",
    judul: "Copot kepala dinas pendidikan kota karena lalai",
    tanggal_ditolak: "2026-10-22T03:00:00Z",
    alasan: ["menyebut_pegawai", "bukan_wewenang_pusat"],
    alasan_teks: ["Menyebut nama pegawai selain pimpinan", "Bukan wewenang pemerintah pusat"],
    gambar_utama: null,
    kategori: k("pendidikan"),
    instansi: i("kemendikdasmen"),
    dibuat: "2026-10-18T03:00:00Z",
  },
  {
    id: "0193a7f2-4000-7000-8000-000000000415",
    nomor: "KWL-2026-000415",
    judul: "Batalkan putusan pengadilan kasus lahan warga",
    tanggal_ditolak: "2026-10-15T03:00:00Z",
    alasan: ["perkara_pengadilan"],
    alasan_teks: ["Menyangkut perkara di pengadilan"],
    gambar_utama: "/contoh/sampah.jpg",
    kategori: k("layanan_publik"),
    instansi: i("atrbpn", "Kementerian ATR/BPN"),
    dibuat: "2026-10-10T03:00:00Z",
  },
];

const ISI: Record<string, string> = {
  "KWL-2026-000412":
    "Banyak lowongan kerja di Indonesia mencantumkan batas usia maksimal, misalnya 25 atau 30 tahun, untuk posisi yang sebenarnya tidak menuntut usia tertentu. Akibatnya, pencari kerja berusia di atas 30 tahun, termasuk ibu yang kembali bekerja dan korban PHK, tersingkir sebelum sempat diuji kemampuannya.\n\nKami meminta Kementerian Ketenagakerjaan menerbitkan aturan yang melarang pencantuman batas usia pada iklan lowongan kerja, kecuali untuk jabatan yang secara sah mensyaratkannya, serta menyediakan kanal pengaduan bagi pencari kerja yang mengalami diskriminasi usia.",
  "KWL-2026-000587":
    "Tarif listrik terus naik dan memberatkan banyak keluarga, terutama pada musim kemarau ketika pemakaian kipas angin dan pompa air meningkat. Kenaikan ini dirasakan oleh semua golongan rumah tangga, termasuk keluarga yang tidak menerima subsidi.\n\nKami meminta Kementerian ESDM menurunkan tarif listrik untuk semua golongan rumah tangga sebesar 20 persen mulai tahun 2027 dan membuka rincian komponen biaya pembentuk tarif kepada publik.",
};

const hari = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString();

/** Detail petisi publik (GET /petitions/{number}). */
export function detailPublik(nomor: string, peran: string | null): S["DetailPetisiDto"] | null {
  const tolak = petisiDitolak.find((p) => p.nomor === nomor);
  const r: S["RingkasanPetisiDto"] | undefined = tolak
    ? {
        id: tolak.id,
        nomor: tolak.nomor,
        judul: tolak.judul,
        status: "ditolak",
        kategori: tolak.kategori,
        instansi: tolak.instansi,
        jumlah_dukungan: 0,
        dipertimbangkan_dpr: false,
        gambar_utama: tolak.gambar_utama ?? null,
        tanggal_aktif: null,
        tanggal_tutup: null,
      }
    : petisiPublik.find((p) => p.nomor === nomor);
  if (!r) return null;

  const isi =
    ISI[nomor] ??
    `${r.judul}. Masalah ini dirasakan banyak warga dan belum ada aturan yang menyelesaikannya.\n\nKami meminta ${r.instansi.nama} menindaklanjuti tuntutan ini secara terbuka dan melaporkan perkembangannya kepada publik.`;
  const lain = ["/contoh/mahasiswa.jpg", "/gambar/hero-istana.jpg", "/contoh/kios.jpg"].filter(
    (g) => g !== r.gambar_utama,
  );
  const sisa =
    r.tanggal_tutup && Date.parse(r.tanggal_tutup) > Date.now()
      ? Math.ceil((Date.parse(r.tanggal_tutup) - Date.now()) / 86_400_000)
      : null;

  const d: S["DetailPetisiDto"] = {
    ...r,
    isi,
    gambar: r.gambar_utama ? [r.gambar_utama, ...lain.slice(0, 2)] : [],
    contoh_pertanyaan: [
      "Apa yang diminta petisi ini?",
      "Siapa yang harus menanggapi?",
      "Berapa dukungan yang dibutuhkan?",
    ],
    dukungan_saya: null,
    lewat_tenggat: false,
    og: {
      judul: r.judul,
      deskripsi: isi.slice(0, 160),
      gambar: r.gambar_utama ?? null,
      jumlah_dukungan: r.jumlah_dukungan,
    },
    pembahasan_dpr: null,
    penolakan: null,
    sisa_hari: sisa,
    tanggal_ambang: null,
    tenggat_tanggapan: null,
    tanggapan: [],
  };

  if (r.jumlah_dukungan >= 10_000 && r.tanggal_aktif) {
    d.tanggal_ambang = hari(r.tanggal_aktif, 60);
    d.tenggat_tanggapan = hari(d.tanggal_ambang, 30);
  }
  if (r.status === "menunggu_tanggapan") {
    // 000366 sengaja melewati tenggat supaya tanda Lewat Tenggat bisa dicoba.
    const sekarang = new Date().toISOString();
    d.tanggal_ambang = hari(sekarang, nomor === "KWL-2026-000366" ? -45 : -20);
    d.tenggat_tanggapan = hari(d.tanggal_ambang, 30);
    d.lewat_tenggat = Date.parse(d.tenggat_tanggapan) < Date.now();
  }
  const ditanggapi = petisiDitanggapi.find((p) => p.nomor === nomor);
  if (ditanggapi) {
    d.tanggapan = [
      {
        id: `${ditanggapi.id}-t2`,
        instansi: r.instansi,
        status: "terbit",
        sikap: ditanggapi.sikap,
        versi_draf: 2,
        diubah_pada: ditanggapi.terbit_pada,
        terbit_pada: ditanggapi.terbit_pada,
        penjelasan: `${r.instansi.nama} telah mengkaji tuntutan petisi ini bersama unit teknis terkait. Kami akan menyusun aturan pelaksana dan menghitung kebutuhan anggaran pada tahun berjalan.\n\nMulai Januari 2027 kami juga akan menerbitkan laporan perkembangan setiap tiga bulan di situs resmi, sehingga warga dapat memantau tindak lanjutnya.`,
        lampiran: [
          {
            id: "0193a7f2-5000-7000-8000-000000000001",
            nama: "Rencana-tindak-lanjut.pdf",
            ukuran: 1_240_000,
            urutan: 1,
            tautan: "/api/v1/files/0193a7f2-5000-7000-8000-000000000001",
          },
        ],
      },
      {
        id: `${ditanggapi.id}-t1`,
        instansi: r.instansi,
        status: "digantikan",
        sikap: "dipertimbangkan",
        versi_draf: 1,
        diubah_pada: hari(ditanggapi.terbit_pada, -10),
        terbit_pada: hari(ditanggapi.terbit_pada, -10),
        penjelasan:
          "Kami sedang mengkaji tuntutan petisi ini dan akan memberi tanggapan lengkap dalam waktu dekat.",
        lampiran: [],
      },
    ];
    d.tanggal_ambang = hari(ditanggapi.terbit_pada, -25);
    d.tenggat_tanggapan = hari(d.tanggal_ambang, 30);
  }
  if (r.status === "dijadwalkan_dpr") {
    d.pembahasan_dpr = {
      status: "dijadwalkan",
      tanggal_pembahasan: "2026-12-10",
      diubah_pada: "2026-11-05T03:00:00Z",
      alasan: null,
      tautan_hasil: null,
      alat_kelengkapan: "Komisi X",
      catatan: "Petisi masuk agenda rapat kerja Komisi X bersama Kementerian Pendidikan Dasar dan Menengah.",
    };
  }
  if (tolak) {
    const serupa = tolak.serupa ? petisiPublik.find((p) => p.nomor === tolak.serupa) : undefined;
    d.penolakan = {
      alasan: tolak.alasan,
      alasan_teks: tolak.alasan_teks,
      catatan: tolak.catatan ?? null,
      tanggal: tolak.tanggal_ditolak,
      petisi_serupa: serupa ? { nomor: serupa.nomor, judul: serupa.judul } : null,
    };
  }
  if (peran === "warga" && ["KWL-2026-000405", "KWL-2026-000377"].includes(nomor)) {
    d.dukungan_saya = { tanggal: "2026-11-14T03:00:00Z", terima_kabar: true };
  }
  return d;
}

/** Sebaran dukungan per provinsi (GET /petitions/{number}/distribution). */
export function sebaranPublik(jumlah: number): S["SebaranDukunganDto"] {
  const porsi: [string, string, number][] = [
    ["32", "Jawa Barat", 0.244],
    ["31", "DKI Jakarta", 0.201],
    ["35", "Jawa Timur", 0.154],
    ["33", "Jawa Tengah", 0.112],
    ["36", "Banten", 0.071],
    ["12", "Sumatera Utara", 0.052],
    ["73", "Sulawesi Selatan", 0.041],
    ["34", "DI Yogyakarta", 0.038],
    ["51", "Bali", 0.031],
    ["16", "Sumatera Selatan", 0.029],
    ["64", "Kalimantan Timur", 0.027],
  ];
  const data = porsi
    .map(([kode_provinsi, nama_provinsi, p]) => ({
      kode_provinsi,
      nama_provinsi,
      jumlah: Math.round(jumlah * p),
    }))
    .filter((x) => x.jumlah > 0);
  return { data, total: jumlah };
}

/** Linimasa peristiwa petisi (GET /petitions/{number}/timeline), diturunkan dari detail. */
export function linimasaPublik(d: S["DetailPetisiDto"]): S["LinimasaDto"] {
  const tolak = petisiDitolak.find((p) => p.nomor === d.nomor);
  const dibuat = tolak?.dibuat ?? (d.tanggal_aktif ? hari(d.tanggal_aktif, -10) : new Date().toISOString());
  const data: S["ButirLinimasaDto"][] = [
    { peristiwa: "petisi_dibuat", dari: null, ke: "draf", waktu: dibuat, data: null },
    {
      peristiwa: "pendukung_awal_tercapai",
      dari: "draf",
      ke: "menunggu_pemeriksaan",
      waktu: hari(dibuat, 3),
      data: null,
    },
  ];
  if (d.penolakan) {
    data.push({
      peristiwa: "ditolak",
      dari: "menunggu_pemeriksaan",
      ke: "ditolak",
      waktu: d.penolakan.tanggal,
      data: null,
    });
    return { data };
  }
  if (d.tanggal_aktif)
    data.push({
      peristiwa: "disetujui",
      dari: "menunggu_pemeriksaan",
      ke: "aktif",
      waktu: d.tanggal_aktif,
      data: null,
    });
  if (d.tanggal_ambang)
    data.push({
      peristiwa: "ambang_10000",
      dari: "aktif",
      ke: "menunggu_tanggapan",
      waktu: d.tanggal_ambang,
      data: null,
    });
  // Tanggapan pertama "terbit", berikutnya "diperbarui" (tanggapan lama berstatus digantikan).
  for (const [n, t] of [...d.tanggapan].reverse().entries())
    if (t.terbit_pada)
      data.push({
        peristiwa: n === 0 ? "tanggapan_terbit" : "tanggapan_diperbarui",
        dari: "menunggu_tanggapan",
        ke: "ditanggapi",
        waktu: t.terbit_pada,
        data: null,
      });
  if (d.pembahasan_dpr)
    data.push({
      peristiwa: "dijadwalkan_dpr",
      dari: "ditanggapi",
      ke: "dijadwalkan_dpr",
      waktu: d.pembahasan_dpr.diubah_pada,
      data: null,
    });
  if (d.status === "ditutup" && d.tanggal_tutup)
    data.push({ peristiwa: "ditutup", dari: "aktif", ke: "ditutup", waktu: d.tanggal_tutup, data: null });
  return { data: data.sort((a, b) => a.waktu.localeCompare(b.waktu)) };
}
