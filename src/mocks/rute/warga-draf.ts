import { butuhMasuk, galat, json, type Rute } from "../util";
import { dukungAwalSaya, dukunganSaya, keDto, notifikasi, pengaturan, petisiSaya } from "./warga-toko";

/** Paginasi kursor sederhana: kursor = indeks berikutnya. */
function halaman<T>(daftar: T[], query: URLSearchParams) {
  const batas = Math.min(50, Math.max(1, Number(query.get("limit") ?? 20) || 20));
  const mulai = Number(query.get("after") ?? 0) || 0;
  return {
    data: daftar.slice(mulai, mulai + batas),
    kursor_berikut: mulai + batas < daftar.length ? String(mulai + batas) : null,
  };
}

/**
 * Mock petisi buatan sendiri dan pendukung awal. Pemilik: FE 2. Digabung ke ruteWarga.
 *  - GET /me/petitions memakai kursor (after = indeks berikutnya)
 *  - PATCH/DELETE /me/petitions/:id ditolak 409 DRAF_TERKUNCI bila sudah ada pendukung awal
 *  - Dukungan awal: token milik petisi warga dummy sendiri -> 409 PEMBUAT_TIDAK_BOLEH.
 *    Petisi draf "a1b2c3d4..." di benih adalah milik warga dummy. Untuk mencoba sebagai teman,
 *    pakai tautan petisi baru lalu buka dengan token ditambah "teman" di akhir, misalnya /d/<token>teman.
 *  - 21 pendukung awal -> PENDUKUNG_AWAL_PENUH, dukungan kedua -> SUDAH_MENDUKUNG
 */

const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const idempoten = new Map<string, unknown>();

/** Token "teman": token asli + akhiran "teman" supaya warga dummy bisa mencoba sebagai orang lain. */
function cariToken(token: string) {
  const teman = token.endsWith("teman");
  const asli = teman ? token.slice(0, -"teman".length) : token;
  const p = petisiSaya.find(
    (x) => x.token_draf === asli && ["draf", "menunggu_pemeriksaan"].includes(x.status),
  );
  return p ? { p, teman } : null;
}

export const ruteDraf: Rute[] = [
  // Dukungan saya
  [
    "GET",
    "/api/v1/me/supports",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const { data, kursor_berikut } = halaman(dukunganSaya, ctx.query);
      return json({ data, meta: { kursor_berikut } });
    },
  ],
  [
    "PATCH",
    "/api/v1/me/supports/:petition_id",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const d = dukunganSaya.find((x) => x.petisi_id === ctx.params.petition_id);
      if (!d) return galat(404, "TIDAK_DITEMUKAN", "Anda belum pernah mendukung petisi ini.");
      const b = await ctx.body();
      if (typeof b.terima_kabar !== "boolean")
        return galat(422, "VALIDASI_GAGAL", "terima_kabar wajib boolean.");
      d.terima_kabar = b.terima_kabar;
      return new Response(null, { status: 204 });
    },
  ],

  // Notifikasi dan pengaturan
  [
    "GET",
    "/api/v1/me/notifications",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const daftar = ctx.query.get("unread") === "true" ? notifikasi.filter((n) => !n.dibaca) : notifikasi;
      const { data, kursor_berikut } = halaman(daftar, ctx.query);
      return json({
        data,
        meta: { kursor_berikut, belum_dibaca: notifikasi.filter((n) => !n.dibaca).length },
      });
    },
  ],
  [
    "POST",
    "/api/v1/me/notifications/read",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const b = await ctx.body();
      if (b.semua === true) notifikasi.forEach((n) => (n.dibaca = true));
      else if (typeof b.id === "number") {
        const n = notifikasi.find((x) => x.id === b.id);
        if (!n) return galat(404, "TIDAK_DITEMUKAN", "Notifikasi tidak ditemukan.");
        n.dibaca = true;
      } else return galat(422, "VALIDASI_GAGAL", "Kirim id atau semua=true.");
      return new Response(null, { status: 204 });
    },
  ],
  ["GET", "/api/v1/me/settings", (ctx) => butuhMasuk(ctx, "warga") ?? json(pengaturan)],
  [
    "PUT",
    "/api/v1/me/settings",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const b = await ctx.body();
      for (const k of Object.keys(pengaturan) as (keyof typeof pengaturan)[]) {
        if (typeof b[k] === "boolean") pengaturan[k] = b[k] as boolean;
      }
      return json(pengaturan);
    },
  ],

  [
    "GET",
    "/api/v1/me/petitions",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const batas = Math.min(50, Math.max(1, Number(ctx.query.get("limit") ?? 20) || 20));
      const mulai = Number(ctx.query.get("after") ?? 0) || 0;
      const data = petisiSaya.slice(mulai, mulai + batas).map(keDto);
      const berikut = mulai + batas < petisiSaya.length ? String(mulai + batas) : null;
      return json({ data, meta: { kursor_berikut: berikut } });
    },
  ],
  [
    "PATCH",
    "/api/v1/me/petitions/:id",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const p = petisiSaya.find((x) => x.id === ctx.params.id);
      if (!p) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      if (p.status !== "draf" || p.jumlah_pendukung_awal > 0)
        return galat(409, "DRAF_TERKUNCI", "Draf sudah punya pendukung awal dan tidak dapat diubah.");
      const b = await ctx.body();
      const isian: { isian: string; aturan: string; pesan: string }[] = [];
      if (typeof b.judul === "string" && (b.judul.trim().length < 10 || b.judul.trim().length > 80))
        isian.push({ isian: "judul", aturan: "panjang", pesan: "Judul harus 10 sampai 80 karakter." });
      if (typeof b.isi === "string" && (b.isi.trim().length < 100 || b.isi.trim().length > 3000))
        isian.push({ isian: "isi", aturan: "panjang", pesan: "Isi harus 100 sampai 3.000 karakter." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", { isian });
      if (typeof b.judul === "string") p.judul = b.judul.trim();
      if (typeof b.isi === "string") p.isi = b.isi.trim();
      return new Response(null, { status: 204 });
    },
  ],
  [
    "DELETE",
    "/api/v1/me/petitions/:id",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const n = petisiSaya.findIndex((x) => x.id === ctx.params.id);
      if (n < 0) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      const p = petisiSaya[n];
      if (p.status !== "draf" || p.jumlah_pendukung_awal > 0)
        return galat(409, "DRAF_TERKUNCI", "Draf sudah punya pendukung awal dan tidak dapat dibatalkan.");
      petisiSaya.splice(n, 1);
      return new Response(null, { status: 204 });
    },
  ],
  [
    "GET",
    "/api/v1/petitions/drafts/:token",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const hasil = cariToken(ctx.params.token);
      if (!hasil) return galat(404, "TIDAK_DITEMUKAN", "Tautan draf tidak dikenal atau sudah tidak berlaku.");
      const { p } = hasil;
      return json({
        judul: p.judul,
        isi: p.isi,
        kategori: p.kategori,
        instansi: p.instansi,
        gambar: [],
        jumlah_pendukung_awal: p.jumlah_pendukung_awal,
        minimal: 5,
        maksimal: 21,
        status: p.status,
        kedaluwarsa_pada: p.kedaluwarsa_pada,
      });
    },
  ],
  [
    "POST",
    "/api/v1/petitions/drafts/:token/initial-supports",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const kunci = ctx.req.headers.get("idempotency-key");
      if (!kunci || !POLA_UUID.test(kunci))
        return galat(422, "VALIDASI_GAGAL", "Idempotency-Key hilang atau bukan UUID.");
      if (idempoten.has(kunci)) return json(idempoten.get(kunci), 201);
      const hasil = cariToken(ctx.params.token);
      if (!hasil) return galat(404, "TIDAK_DITEMUKAN", "Tautan draf tidak dikenal atau sudah tidak berlaku.");
      const { p, teman } = hasil;
      if (!teman)
        return galat(409, "PEMBUAT_TIDAK_BOLEH", "Pembuat tidak dapat mendukung petisinya sendiri.");
      if (p.status !== "draf")
        return galat(409, "PETISI_TIDAK_MENERIMA_DUKUNGAN", "Petisi ini sudah tidak menerima dukungan awal.");
      if (dukungAwalSaya.has(p.token_draf))
        return galat(409, "SUDAH_MENDUKUNG", "Anda sudah menjadi pendukung awal petisi ini.", {
          tanggal_dukungan: new Date().toISOString(),
        });
      if (p.jumlah_pendukung_awal >= 21)
        return galat(409, "PENDUKUNG_AWAL_PENUH", "Petisi ini sudah mencapai 21 pendukung awal.");
      dukungAwalSaya.add(p.token_draf);
      p.jumlah_pendukung_awal += 1;
      if (p.jumlah_pendukung_awal >= 5) p.status = "menunggu_pemeriksaan";
      const body = { jumlah_pendukung_awal: p.jumlah_pendukung_awal, status: p.status };
      idempoten.set(kunci, body);
      return json(body, 201);
    },
  ],
];
