import { instansi } from "../data";
import { butuhMasuk, galat, json, type Ctx, type Rute } from "../util";
import { antrean, audit, catatAudit, halamanKursor, moderasi, pengawasan, petugas } from "./admin-toko";

/**
 * Mock panel Admin (/admin/*). Pemilik: FE 2. Data memori ada di ./admin-toko.ts.
 *  - Setujui/tolak pemeriksaan wajib Idempotency-Key, kunci yang sama membalas hasil yang sama.
 *  - Alihkan petisi kedua kali -> 409 SUDAH_DIALIHKAN. Minta ulang hanya untuk status ditanggapi.
 *  - Undang petugas dengan email yang sudah ada -> 409 EMAIL_SUDAH_TERDAFTAR.
 */

const HARI = 86_400_000;
const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const idempoten = new Map<string, { status: number; body: unknown }>();
const sudahDialihkan = new Set<string>();

const admin = (ctx: Ctx) => butuhMasuk(ctx, "admin");
const tidakAda = () => galat(404, "TIDAK_DITEMUKAN", "Data tidak ditemukan.");

function kunciIdempoten(ctx: Ctx) {
  const k = ctx.req.headers.get("idempotency-key");
  if (!k) return { galat: galat(400, "IDEMPOTENCY_KEY_WAJIB", "Header Idempotency-Key wajib dikirim.") };
  if (!POLA_UUID.test(k))
    return { galat: galat(422, "IDEMPOTENCY_KEY_BEDA_ISI", "Idempotency-Key harus UUID.") };
  return { kunci: k, ulang: idempoten.get(k) };
}

const TAB_KOMENTAR: Record<string, (s: (typeof moderasi)[number]) => boolean> = {
  reported: (k) => k.status === "dilaporkan",
  auto_hidden: (k) => k.status === "disembunyikan_otomatis",
  hidden: (k) => k.status === "disembunyikan",
  restored: (k) => k.status === "tampil" && !!k.dipulihkan_pada,
};

function jumlahTab() {
  return {
    dilaporkan: moderasi.filter(TAB_KOMENTAR.reported).length,
    disembunyikan_otomatis: moderasi.filter(TAB_KOMENTAR.auto_hidden).length,
    disembunyikan: moderasi.filter(TAB_KOMENTAR.hidden).length,
    dipulihkan: moderasi.filter(TAB_KOMENTAR.restored).length,
  };
}

function alasanTeks(kode: string) {
  return (
    {
      serupa: "Sama dengan petisi yang sudah ada",
      tidak_jelas: "Tidak meminta tindakan yang jelas",
      bukan_wewenang: "Bukan wewenang pemerintah pusat",
      pengadilan: "Menyangkut perkara di pengadilan",
      nama_pegawai: "Menyebut nama pegawai selain pimpinan",
      sara_fitnah: "Mengandung SARA, ujaran kebencian, atau fitnah",
      hoaks: "Memuat informasi bohong atau hoaks",
    } as Record<string, string>
  )[kode];
}

export const ruteAdmin: Rute[] = [
  [
    "GET",
    "/api/v1/admin/dashboard",
    (ctx) =>
      admin(ctx) ??
      json({
        antrean_pemeriksaan: antrean.length,
        menunggu_tanggapan: pengawasan.filter((p) => p.status === "menunggu_tanggapan").length,
        lewat_tenggat: pengawasan.filter((p) => p.lewat_tenggat).length,
        menunggu_tahap_dpr: pengawasan.filter((p) => p.status === "ditanggapi" && p.dipertimbangkan_dpr)
          .length,
        komentar_dilaporkan: moderasi.filter((k) => TAB_KOMENTAR.reported(k) || TAB_KOMENTAR.auto_hidden(k))
          .length,
      }),
  ],

  // Pemeriksaan
  [
    "GET",
    "/api/v1/admin/reviews",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const urut = [...antrean].sort((a, b) => a.waktu_menunggu.localeCompare(b.waktu_menunggu));
      const { data, kursor_berikut } = halamanKursor(urut, ctx.query);
      return json({
        data: data.map(({ isi, pembuat, dibuat_pada, ...b }) => (void [isi, pembuat, dibuat_pada], b)),
        meta: { kursor_berikut },
      });
    },
  ],
  [
    "GET",
    "/api/v1/admin/reviews/:id",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const p = antrean.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      const mirip = antrean
        .filter((x) => x.id !== p.id && x.kategori.kode === p.kategori.kode)
        .slice(0, 3)
        .map((x) => ({
          id: x.id,
          nomor: x.nomor,
          judul: x.judul,
          status: "menunggu_pemeriksaan",
          kategori: x.kategori,
          instansi: x.instansi,
          jumlah_dukungan: 0,
          dipertimbangkan_dpr: false,
          gambar_utama: null,
          skor: 0.42,
          alasan_tolak: null,
          tanggal_aktif: null,
          tanggal_tutup: null,
        }));
      return json({
        id: p.id,
        nomor: p.nomor,
        judul: p.judul,
        isi: p.isi,
        status: "menunggu_pemeriksaan",
        kategori: p.kategori,
        instansi: p.instansi,
        jumlah_pendukung_awal: p.jumlah_pendukung_awal,
        gambar: [],
        pembuat: p.pembuat,
        dibuat_pada: p.dibuat_pada,
        petisi_mirip: mirip,
        riwayat: [
          { peristiwa: "petisi_dibuat", dari: null, ke: "draf", waktu: p.dibuat_pada, data: null },
          {
            peristiwa: "pendukung_awal_lengkap",
            dari: "draf",
            ke: "menunggu_pemeriksaan",
            waktu: p.waktu_menunggu,
            data: { jumlah_pendukung_awal: p.jumlah_pendukung_awal },
          },
        ],
      });
    },
  ],
  [
    "POST",
    "/api/v1/admin/reviews/:id/approve",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const k = kunciIdempoten(ctx);
      if (k.galat) return k.galat;
      if (k.ulang) return json(k.ulang.body, k.ulang.status);
      const n = antrean.findIndex((x) => x.id === ctx.params.id);
      if (n < 0) return tidakAda();
      const [p] = antrean.splice(n, 1);
      const sekarang = new Date();
      const tutup = new Date(sekarang.getTime() + 182 * HARI);
      const body = {
        id: p.id,
        nomor: p.nomor,
        status: "aktif",
        jumlah_dukungan: 1 + p.jumlah_pendukung_awal,
        tanggal_aktif: sekarang.toISOString(),
        tanggal_tutup: tutup.toISOString(),
      };
      idempoten.set(k.kunci!, { status: 200, body });
      catatAudit("petisi.disetujui", "petisi", p.id, { nomor: p.nomor });
      return json(body);
    },
  ],
  [
    "POST",
    "/api/v1/admin/reviews/:id/reject",
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const k = kunciIdempoten(ctx);
      if (k.galat) return k.galat;
      if (k.ulang) return json(k.ulang.body, k.ulang.status);
      const p = antrean.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      const b = await ctx.body();
      const alasan = Array.isArray(b.alasan) ? (b.alasan as string[]) : [];
      const isian: { isian: string; aturan: string; pesan: string }[] = [];
      if (!alasan.length || alasan.some((a) => !alasanTeks(a)))
        isian.push({ isian: "alasan", aturan: "minimal_1", pesan: "Pilih minimal satu alasan penolakan." });
      if (alasan.includes("serupa") && !b.petisi_serupa_id)
        isian.push({
          isian: "petisi_serupa_id",
          aturan: "wajib",
          pesan: "Pilih petisi serupa yang menjadi rujukan.",
        });
      if (typeof b.catatan === "string" && b.catatan.length > 500)
        isian.push({ isian: "catatan", aturan: "maks_500", pesan: "Catatan maksimal 500 karakter." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", { isian });
      antrean.splice(antrean.indexOf(p), 1);
      const body = {
        id: p.id,
        nomor: p.nomor,
        status: "ditolak",
        alasan,
        alasan_teks: alasan.map(alasanTeks),
        catatan: (b.catatan as string) || null,
        petisi_serupa_id: (b.petisi_serupa_id as string) || null,
      };
      idempoten.set(k.kunci!, { status: 200, body });
      catatAudit("petisi.ditolak", "petisi", p.id, { nomor: p.nomor, alasan });
      return json(body);
    },
  ],

  // Pengawasan tanggapan
  [
    "GET",
    "/api/v1/admin/monitoring",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const agency = ctx.query.get("agency");
      const status = ctx.query.get("status");
      if (status && !["menunggu_tanggapan", "ditanggapi", "lewat_tenggat"].includes(status))
        return galat(422, "VALIDASI_GAGAL", "Status tidak dikenal.");
      const daftar = pengawasan
        .filter((p) => !agency || p.instansi.kode === agency)
        .filter((p) => !status || (status === "lewat_tenggat" ? p.lewat_tenggat : p.status === status))
        .sort((a, b) => (a.sisa_hari ?? 9999) - (b.sisa_hari ?? 9999));
      const { data, kursor_berikut } = halamanKursor(daftar, ctx.query);
      return json({ data, meta: { kursor_berikut } });
    },
  ],
  [
    "POST",
    "/api/v1/admin/petitions/:id/reassign",
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const p = pengawasan.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      if (sudahDialihkan.has(p.id))
        return galat(409, "SUDAH_DIALIHKAN", "Petisi ini sudah pernah dialihkan.");
      if (p.status !== "menunggu_tanggapan")
        return galat(409, "TRANSISI_TIDAK_SAH", "Hanya petisi yang menunggu tanggapan yang dapat dialihkan.");
      const b = await ctx.body();
      const tujuan = instansi.find((x) => x.kode === b.instansi);
      const alasan = String(b.alasan ?? "").trim();
      if (!tujuan || tujuan.kode === p.instansi.kode || alasan.length < 10)
        return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", {
          isian: [
            ...(!tujuan || tujuan.kode === p.instansi.kode
              ? [{ isian: "instansi", aturan: "beda", pesan: "Pilih instansi lain dari instansi saat ini." }]
              : []),
            ...(alasan.length < 10
              ? [{ isian: "alasan", aturan: "min_10", pesan: "Alasan minimal 10 karakter." }]
              : []),
          ],
        });
      sudahDialihkan.add(p.id);
      p.instansi = tujuan;
      p.sisa_hari = 30;
      p.lewat_tenggat = false;
      p.ada_draf = false;
      p.tenggat_tanggapan = new Date(Date.now() + 30 * HARI).toISOString();
      catatAudit("petisi.dialihkan", "petisi", p.id, { instansi_baru: tujuan.kode });
      return json({ petisi_id: p.id, instansi_baru: tujuan.kode, tenggat_baru: p.tenggat_tanggapan });
    },
  ],
  [
    "POST",
    "/api/v1/admin/petitions/:id/request-revision",
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const p = pengawasan.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      if (p.status !== "ditanggapi")
        return galat(
          409,
          "TRANSISI_TIDAK_SAH",
          "Hanya petisi berstatus ditanggapi yang dapat diminta tanggapan ulang.",
        );
      const b = await ctx.body();
      if (String(b.alasan ?? "").trim().length < 10)
        return galat(422, "VALIDASI_GAGAL", "Alasan minimal 10 karakter.", {
          isian: [{ isian: "alasan", aturan: "min_10", pesan: "Alasan minimal 10 karakter." }],
        });
      p.status = "menunggu_tanggapan";
      p.sisa_hari = 14;
      p.tenggat_tanggapan = new Date(Date.now() + 14 * HARI).toISOString();
      catatAudit("tanggapan.diminta_ulang", "petisi", p.id, {});
      return json({
        petisi_id: p.id,
        tanggapan_lama_id: crypto.randomUUID(),
        tenggat_baru: p.tenggat_tanggapan,
      });
    },
  ],

  // Akun petugas
  [
    "GET",
    "/api/v1/admin/officers",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const agency = ctx.query.get("agency");
      const status = ctx.query.get("status");
      const daftar = petugas
        .filter((p) => !agency || p.instansi.kode === agency)
        .filter((p) => !status || p.status === status);
      const { data, kursor_berikut } = halamanKursor(daftar, ctx.query);
      return json({ data, meta: { kursor_berikut } });
    },
  ],
  [
    "POST",
    "/api/v1/admin/officers",
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const b = await ctx.body();
      const email = String(b.email ?? "")
        .trim()
        .toLowerCase();
      const nama = String(b.nama ?? "").trim();
      const inst = instansi.find((x) => x.kode === b.instansi);
      const isian = [
        ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
          ? [{ isian: "email", aturan: "email", pesan: "Email tidak sah." }]
          : []),
        ...(nama.length < 3 ? [{ isian: "nama", aturan: "min_3", pesan: "Nama minimal 3 karakter." }] : []),
        ...(!inst ? [{ isian: "instansi", aturan: "dikenal", pesan: "Pilih instansi." }] : []),
      ];
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", { isian });
      if (petugas.some((p) => p.email === email))
        return galat(409, "EMAIL_SUDAH_TERDAFTAR", "Email ini sudah dipakai akun petugas lain.");
      const baru = {
        id: crypto.randomUUID(),
        nama,
        email,
        instansi: inst!,
        status: "belum_aktif",
        dibuat_pada: new Date().toISOString(),
        diubah_pada: new Date().toISOString(),
      };
      petugas.unshift(baru);
      catatAudit("petugas.diundang", "pengguna", baru.id, { instansi: inst!.kode });
      return json({ id: baru.id }, 201);
    },
  ],
  [
    "PATCH",
    "/api/v1/admin/officers/:id",
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const p = petugas.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      const b = await ctx.body();
      if (typeof b.nama === "string") {
        if (b.nama.trim().length < 3)
          return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", {
            isian: [{ isian: "nama", aturan: "min_3", pesan: "Nama minimal 3 karakter." }],
          });
        p.nama = b.nama.trim();
      }
      if (typeof b.instansi === "string") {
        const inst = instansi.find((x) => x.kode === b.instansi);
        if (!inst)
          return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", {
            isian: [{ isian: "instansi", aturan: "dikenal", pesan: "Instansi tidak dikenal." }],
          });
        p.instansi = inst;
      }
      if (typeof b.status === "string") {
        if (!["aktif", "nonaktif"].includes(b.status))
          return galat(422, "VALIDASI_GAGAL", "Status tidak sah.");
        p.status = b.status;
      }
      p.diubah_pada = new Date().toISOString();
      catatAudit("petugas.diubah", "pengguna", p.id, { status: p.status });
      return json(p);
    },
  ],
  [
    "POST",
    "/api/v1/admin/officers/:id/invitation",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const p = petugas.find((x) => x.id === ctx.params.id);
      if (!p) return tidakAda();
      if (p.status !== "belum_aktif")
        return galat(
          409,
          "TRANSISI_TIDAK_SAH",
          "Undangan hanya bisa dikirim ulang untuk akun yang belum aktif.",
        );
      p.diubah_pada = new Date().toISOString();
      return new Response(null, { status: 204 });
    },
  ],

  // Moderasi komentar
  [
    "GET",
    "/api/v1/admin/comments",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const tab = ctx.query.get("tab") ?? "reported";
      const saring = TAB_KOMENTAR[tab];
      if (!saring) return galat(422, "VALIDASI_GAGAL", "Tab tidak dikenal.");
      const { data, kursor_berikut } = halamanKursor(moderasi.filter(saring), ctx.query);
      return json({ data, meta: { kursor_berikut, jumlah_tab: jumlahTab() } });
    },
  ],
  ...(["dismiss", "hide", "restore"] as const).map((aksi): Rute => [
    "POST",
    `/api/v1/admin/comments/:id/${aksi}`,
    async (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const k = moderasi.find((x) => x.id === ctx.params.id);
      if (!k) return galat(404, "KOMENTAR_TIDAK_DITEMUKAN", "Komentar tidak ditemukan.");
      const sekarang = new Date().toISOString();
      if (aksi === "dismiss") {
        k.status = "tampil";
        k.dipulihkan_pada = null;
      } else if (aksi === "hide") {
        const b = await ctx.body();
        if (!b.alasan || (typeof b.catatan === "string" && b.catatan.length > 500))
          return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", {
            isian: [
              ...(!b.alasan
                ? [{ isian: "alasan", aturan: "wajib", pesan: "Pilih alasan penyembunyian." }]
                : []),
              ...(typeof b.catatan === "string" && b.catatan.length > 500
                ? [{ isian: "catatan", aturan: "maks_500", pesan: "Catatan maksimal 500 karakter." }]
                : []),
            ],
          });
        k.status = "disembunyikan";
        k.alasan_sembunyi = String(b.alasan);
        k.catatan_sembunyi = (b.catatan as string) || null;
        k.disembunyikan_pada = sekarang;
      } else {
        if (!["disembunyikan", "disembunyikan_otomatis"].includes(k.status))
          return galat(422, "VALIDASI_GAGAL", "Komentar tidak dalam status tersembunyi.");
        k.status = "tampil";
        k.dipulihkan_pada = sekarang;
      }
      catatAudit(`komentar.${aksi}`, "komentar", k.id, {});
      return json({ id: k.id, status: k.status });
    },
  ]),

  // Audit
  [
    "GET",
    "/api/v1/admin/audit",
    (ctx) => {
      const belum = admin(ctx);
      if (belum) return belum;
      const aksi = ctx.query.get("action");
      const objek = ctx.query.get("object");
      const daftar = audit.filter((a) => (!aksi || a.aksi === aksi) && (!objek || a.objek_jenis === objek));
      const { data, kursor_berikut } = halamanKursor(daftar, ctx.query);
      return json({ data, meta: { kursor_berikut } });
    },
  ],
];
