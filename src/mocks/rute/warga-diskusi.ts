import type { components } from "@/lib/api/schema";
import { petisi } from "../data";
import { butuhMasuk, galat, json, type Ctx, type Rute } from "../util";

type S = components["schemas"];

/**
 * Mock Diskusi Warga (pemilik: FE 2). Digabung ke ruteWarga.
 *  - Petisi berstatus ditutup/ditolak -> keadaan_diskusi "hanya_baca", tulis -> 409 DISKUSI_DITUTUP
 *  - Lebih dari 10 komentar per jam -> 429 KOMENTAR_BATAS_LAJU
 *  - Ubah setelah 15 menit -> 409 KOMENTAR_BATAS_UBAH
 *  - Pelapor kedua kali -> 409 LAPORAN_GANDA. Komentar dummy berlaporan 2 menjadi tersembunyi otomatis pada laporan ke-3.
 */

type Komentar = {
  id: string;
  nomor: string;
  induk_id: string | null;
  isi: string;
  status: string;
  penulis_nama: string;
  penulis_provinsi: string;
  milik_saya: boolean;
  label_pendukung: boolean;
  bermanfaat: number;
  sudah_bermanfaat: boolean;
  laporan: number;
  sudah_dilaporkan: boolean;
  dibuat_pada: string;
  diubah_pada: string | null;
};

const MENIT = 60_000;
const lalu = (menit: number) => new Date(Date.now() - menit * MENIT).toISOString();

function benih(): Komentar[] {
  const k = (
    id: number,
    nomor: string,
    induk: number | null,
    isi: string,
    nama: string,
    prov: string,
    menit: number,
    tambahan: Partial<Komentar> = {},
  ): Komentar => ({
    id: `0193d000-0000-7000-8000-${String(id).padStart(12, "0")}`,
    nomor,
    induk_id: induk === null ? null : `0193d000-0000-7000-8000-${String(induk).padStart(12, "0")}`,
    isi,
    status: "tampil",
    penulis_nama: nama,
    penulis_provinsi: prov,
    milik_saya: false,
    label_pendukung: true,
    bermanfaat: 24,
    sudah_bermanfaat: false,
    laporan: 0,
    sudah_dilaporkan: false,
    dibuat_pada: lalu(menit),
    diubah_pada: null,
    ...tambahan,
  });
  const N = "KWL-2026-000412";
  return [
    k(
      1,
      N,
      null,
      "Saya korban PHK di usia 34 tahun. Hampir semua lowongan yang saya lamar mensyaratkan usia maksimal 30. Aturan ini sangat dibutuhkan.",
      "Budi H.",
      "DKI Jakarta",
      120,
      { bermanfaat: 24 },
    ),
    k(
      2,
      N,
      1,
      "Setuju. Di kota saya juga banyak lowongan admin yang dibatasi usia 25 tahun.",
      "Sari W.",
      "Jawa Timur",
      60,
    ),
    k(
      3,
      N,
      1,
      "Betul, semoga Kemnaker segera menanggapi. Saya sudah membagikan petisi ini ke grup alumni.",
      "Rani S.",
      "Jawa Barat",
      4,
      { milik_saya: true, label_pendukung: false, bermanfaat: 3 },
    ),
    k(
      4,
      N,
      null,
      "Bagaimana dengan jabatan yang memang butuh fisik prima, misalnya petugas lapangan? Semoga pengecualiannya diatur jelas.",
      "Dimas P.",
      "Jawa Tengah",
      300,
      { bermanfaat: 11 },
    ),
    k(5, N, null, "Pembuat petisi ini pasti dibayar partai, jangan percaya!", "Anto K.", "Banten", 400, {
      status: "disembunyikan",
      bermanfaat: 0,
      label_pendukung: false,
    }),
    k(
      6,
      N,
      null,
      "Yang penting kemampuan, bukan usia. Banyak pekerja berpengalaman tersingkir.",
      "Lina M.",
      "Bali",
      600,
      { bermanfaat: 7, laporan: 2 },
    ),
    k(
      7,
      N,
      4,
      "Biasanya ada uji fisik terpisah, jadi batas usia tidak perlu.",
      "Fajar R.",
      "Sumatera Utara",
      280,
      { bermanfaat: 2 },
    ),
    k(8, N, 4, "Setuju dengan uji fisik. Batas usia terlalu kasar.", "Tono M.", "Jawa Barat", 270, {
      bermanfaat: 1,
    }),
    k(9, N, 4, "Perlu juga aturan untuk iklan lowongan di media sosial.", "Ayu N.", "DI Yogyakarta", 260, {
      bermanfaat: 0,
    }),
    k(10, N, 4, "Kalau ada sanksi untuk pemberi kerja, baru efektif.", "Yogi S.", "Kalimantan Timur", 250, {
      bermanfaat: 4,
    }),
  ];
}

const g = globalThis as typeof globalThis & { __kawalKomentar?: Komentar[]; __kawalLajuKomentar?: number[] };
const komentar = (g.__kawalKomentar ??= benih());
const laju = (g.__kawalLajuKomentar ??= []);

const KETERANGAN: Record<string, string> = {
  disembunyikan: "Komentar ini disembunyikan Admin karena melanggar aturan diskusi.",
  disembunyikan_otomatis:
    "Komentar ini disembunyikan sementara karena dilaporkan warga dan sedang ditinjau Admin.",
  dihapus: "Komentar ini telah dihapus penulis.",
};

function keBalasan(k: Komentar, adaSesi: boolean): S["KomentarBalasanDto"] {
  const tampil = k.status === "tampil";
  return {
    id: k.id,
    induk_id: k.induk_id,
    isi: tampil ? k.isi : null,
    keterangan: tampil ? null : (KETERANGAN[k.status] ?? null),
    status: k.status,
    penulis_nama: k.penulis_nama,
    penulis_provinsi: k.penulis_provinsi,
    label_pendukung: k.label_pendukung,
    jumlah_bermanfaat: k.bermanfaat,
    dibuat_pada: k.dibuat_pada,
    diubah_pada: k.diubah_pada,
    ...(adaSesi
      ? {
          milik_saya: k.milik_saya,
          dapat_diubah: k.milik_saya && tampil && Date.now() - new Date(k.dibuat_pada).getTime() < 15 * MENIT,
          sudah_bermanfaat: k.sudah_bermanfaat,
          sudah_dilaporkan: k.sudah_dilaporkan,
        }
      : {}),
  };
}

function cariPetisi(nomor: string) {
  return petisi.find((p) => p.nomor === nomor);
}

const hanyaBaca = (status: string) => ["ditutup", "ditolak"].includes(status);
const tanpaDiskusi = (status: string) => ["draf", "menunggu_pemeriksaan"].includes(status);

function ambil(ctx: Ctx) {
  return komentar.find((x) => x.id === ctx.params.id && x.status !== "dihapus");
}

export const ruteDiskusi: Rute[] = [
  [
    "GET",
    "/api/v1/petitions/:number/comments",
    (ctx) => {
      const p = cariPetisi(ctx.params.number);
      if (!p || tanpaDiskusi(p.status)) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      const sort = ctx.query.get("sort") ?? "top";
      const page = Number(ctx.query.get("page") ?? 1);
      if (!["top", "newest"].includes(sort) || !Number.isInteger(page) || page < 1)
        return galat(422, "VALIDASI_GAGAL", "Parameter sort atau page tidak sah.");
      const adaSesi = ctx.peran === "warga";
      const milik = komentar.filter((k) => k.nomor === p.nomor);
      const utama = milik
        .filter((k) => !k.induk_id)
        .sort((a, b) =>
          sort === "top" ? b.bermanfaat - a.bermanfaat : b.dibuat_pada.localeCompare(a.dibuat_pada),
        );
      const ukuran = 20;
      const data = utama.slice((page - 1) * ukuran, page * ukuran).map((k) => {
        const balasan = milik
          .filter((b) => b.induk_id === k.id)
          .sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada));
        return {
          ...keBalasan(k, adaSesi),
          jumlah_balasan: balasan.length,
          cuplikan_balasan: balasan.slice(0, 3).map((b) => keBalasan(b, adaSesi)),
        };
      });
      return json({
        data,
        jumlah_komentar: milik.filter((k) => k.status === "tampil").length,
        keadaan_diskusi: hanyaBaca(p.status) ? "hanya_baca" : "terbuka",
        meta: { halaman: page, ukuran, total: utama.length },
      });
    },
  ],
  [
    "POST",
    "/api/v1/petitions/:number/comments",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const p = cariPetisi(ctx.params.number);
      if (!p || tanpaDiskusi(p.status)) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      if (hanyaBaca(p.status)) return galat(409, "DISKUSI_DITUTUP", "Diskusi petisi ini hanya baca.");
      const b = await ctx.body();
      const isi = String(b.isi ?? "").trim();
      if (isi.length < 5 || isi.length > 1000)
        return galat(422, "KOMENTAR_PANJANG_SALAH", "Komentar harus 5 sampai 1.000 karakter.");
      const sekarang = Date.now();
      while (laju.length && sekarang - laju[0] > 60 * MENIT) laju.shift();
      if (laju.length >= 10)
        return galat(429, "KOMENTAR_BATAS_LAJU", "Lebih dari 10 komentar dalam satu jam.");
      const induk = b.induk_id ? komentar.find((x) => x.id === b.induk_id) : null;
      if (b.induk_id && (!induk || induk.induk_id))
        return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar induk tidak ditemukan.");
      laju.push(sekarang);
      const baru: Komentar = {
        id: crypto.randomUUID(),
        nomor: p.nomor,
        induk_id: induk?.id ?? null,
        isi,
        status: "tampil",
        penulis_nama: "Rani S.",
        penulis_provinsi: "Jawa Barat",
        milik_saya: true,
        label_pendukung: b.tampilkan_label_pendukung === true,
        bermanfaat: 0,
        sudah_bermanfaat: false,
        laporan: 0,
        sudah_dilaporkan: false,
        dibuat_pada: new Date().toISOString(),
        diubah_pada: null,
      };
      komentar.push(baru);
      return json(keBalasan(baru, true), 201);
    },
  ],
  [
    "GET",
    "/api/v1/comments/:id/replies",
    (ctx) => {
      const k = komentar.find((x) => x.id === ctx.params.id && !x.induk_id);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      const data = komentar
        .filter((b) => b.induk_id === k.id)
        .sort((a, b) => a.dibuat_pada.localeCompare(b.dibuat_pada))
        .map((b) => keBalasan(b, ctx.peran === "warga"));
      return json({ data });
    },
  ],
  [
    "PATCH",
    "/api/v1/comments/:id",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const k = ambil(ctx);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      if (!k.milik_saya) return galat(403, "BUKAN_PENULIS", "Hanya penulis yang dapat mengubah komentar.");
      if (Date.now() - new Date(k.dibuat_pada).getTime() > 15 * MENIT)
        return galat(409, "KOMENTAR_BATAS_UBAH", "Komentar hanya dapat diubah dalam 15 menit.");
      const isi = String((await ctx.body()).isi ?? "").trim();
      if (isi.length < 5 || isi.length > 1000)
        return galat(422, "KOMENTAR_PANJANG_SALAH", "Komentar harus 5 sampai 1.000 karakter.");
      k.isi = isi;
      k.diubah_pada = new Date().toISOString();
      return json(keBalasan(k, true));
    },
  ],
  [
    "DELETE",
    "/api/v1/comments/:id",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const k = ambil(ctx);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      if (!k.milik_saya) return galat(403, "BUKAN_PENULIS", "Hanya penulis yang dapat menghapus komentar.");
      k.status = "dihapus";
      return new Response(null, { status: 204 });
    },
  ],
  ...(["PUT", "DELETE"] as const).map((metode): Rute => [
    metode,
    "/api/v1/comments/:id/helpful",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const k = ambil(ctx);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      const nyala = metode === "PUT";
      if (k.sudah_bermanfaat !== nyala) k.bermanfaat += nyala ? 1 : -1;
      k.sudah_bermanfaat = nyala;
      return json({ jumlah_bermanfaat: k.bermanfaat, sudah_bermanfaat: k.sudah_bermanfaat });
    },
  ]),
  [
    "POST",
    "/api/v1/comments/:id/reports",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const k = ambil(ctx);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      if (k.milik_saya) return galat(403, "AKSES_DITOLAK", "Anda tidak dapat melaporkan komentar sendiri.");
      if (k.sudah_dilaporkan) return galat(409, "LAPORAN_GANDA", "Anda sudah melaporkan komentar ini.");
      const alasan = String((await ctx.body()).alasan ?? "");
      if (
        !["sara_kebencian", "fitnah_hoaks", "spam_promosi", "data_pribadi", "di_luar_topik"].includes(alasan)
      )
        return galat(422, "VALIDASI_GAGAL", "Kode alasan tidak dikenal.");
      k.sudah_dilaporkan = true;
      k.laporan += 1;
      if (k.laporan >= 3 && k.status === "tampil") k.status = "disembunyikan_otomatis";
      return json({ status_komentar: k.status }, 201);
    },
  ],
];
