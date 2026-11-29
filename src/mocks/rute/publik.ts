import { detailPetisi, instansi, kategori, statistik } from "../data";
import {
  berandaPublik as beranda,
  dukunganSaya,
  feedWarga,
  petisiDitanggapi,
  petisiPublik as petisi,
  petisiSaya,
} from "../data-publik";
import { butuhMasuk, galat, json, type Rute } from "../util";

/** Potong daftar memakai kursor angka (indeks awal) seperti API berkursor. */
function halamanKursor<T>(daftar: T[], after: string | null, limit: string | null) {
  const mulai = Math.max(0, Number(after ?? 0) || 0);
  const per = Math.min(50, Math.max(1, Number(limit ?? 20) || 20));
  const akhir = mulai + per;
  return {
    data: daftar.slice(mulai, akhir),
    meta: { kursor_berikut: akhir < daftar.length ? String(akhir) : null },
  };
}

/**
 * Mock endpoint publik (beranda, petisi, referensi). Pemilik: FE 1.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 */
export const rutePublik: Rute[] = [
  // Linimasa Beranda Warga (SCR-W00, FE 1).
  [
    "GET",
    "/api/v1/me/feed",
    (ctx) => {
      const tolak = butuhMasuk(ctx, "warga");
      if (tolak) return tolak;
      const f = ctx.query.get("filter") ?? "newest";
      if (!["newest", "near_10000", "newly_responded", "new_petitions"].includes(f))
        return galat(422, "VALIDASI_GAGAL", "Filter linimasa tidak dikenal.");
      const semua = feedWarga().filter(
        (b) =>
          f === "newest" ||
          (f === "near_10000" &&
            b.petisi.status === "aktif" &&
            b.petisi.jumlah_dukungan >= 7000 &&
            b.petisi.jumlah_dukungan < 10_000) ||
          (f === "newly_responded" && b.jenis === "tanggapan_terbit") ||
          (f === "new_petitions" && b.jenis === "petisi_baru"),
      );
      return json(halamanKursor(semua, ctx.query.get("after"), ctx.query.get("limit")));
    },
  ],
  // Dipakai ringkasan W00. TODO(FE 2): bila FE 2 menambah mock yang sama di warga.ts, hapus dua baris ini.
  [
    "GET",
    "/api/v1/me/petitions",
    (ctx) =>
      butuhMasuk(ctx, "warga") ??
      json(halamanKursor(petisiSaya, ctx.query.get("after"), ctx.query.get("limit"))),
  ],
  [
    "GET",
    "/api/v1/me/supports",
    (ctx) =>
      butuhMasuk(ctx, "warga") ??
      json(halamanKursor(dukunganSaya, ctx.query.get("after"), ctx.query.get("limit"))),
  ],

  ["GET", "/api/livez", () => new Response("ok")],
  ["GET", "/api/readyz", () => json({ status: "siap" })],

  ["GET", "/api/v1/categories", () => json({ data: kategori })],
  ["GET", "/api/v1/agencies", () => json({ data: instansi })],
  ["GET", "/api/v1/stats", () => json(statistik)],
  ["GET", "/api/v1/home", () => json(beranda)],

  [
    "GET",
    "/api/v1/petitions",
    ({ query }) => {
      const q = (query.get("q") ?? "").toLowerCase();
      const cat = query.get("category");
      const ag = query.get("agency");
      const st = query.get("status");
      const sort = query.get("sort") ?? "newest";
      const page = Math.max(1, Number(query.get("page") ?? 1));
      const per = Math.min(50, Math.max(1, Number(query.get("per_page") ?? 12)));
      let data = petisi.filter(
        (p) =>
          (!q || `${p.judul} ${p.instansi.nama} ${p.kategori.nama}`.toLowerCase().includes(q)) &&
          (!cat || p.kategori.kode === cat) &&
          (!ag || p.instansi.kode === ag) &&
          (!st || p.status === st),
      );
      if (sort === "most_supported") data = [...data].sort((a, b) => b.jumlah_dukungan - a.jumlah_dukungan);
      if (sort === "closing_soon")
        data = [...data].sort((a, b) => (a.tanggal_tutup ?? "").localeCompare(b.tanggal_tutup ?? ""));
      return json({
        data: data.slice((page - 1) * per, page * per),
        meta: { total: data.length, halaman: page, ukuran: per },
      });
    },
  ],

  [
    "GET",
    "/api/v1/petitions/responded",
    ({ query }) => {
      const ag = query.get("agency");
      const sikap = query.get("stance");
      const page = Math.max(1, Number(query.get("page") ?? 1));
      const per = Math.min(50, Math.max(1, Number(query.get("per_page") ?? 12)));
      const data = petisiDitanggapi.filter(
        (p) => (!ag || p.instansi.kode === ag) && (!sikap || p.sikap === sikap),
      );
      return json({
        data: data.slice((page - 1) * per, page * per),
        meta: { total: data.length, halaman: page, ukuran: per },
      });
    },
  ],

  [
    "GET",
    "/api/v1/petitions/:number",
    ({ params, peran }) => {
      const p = petisi.find((x) => x.nomor === params.number);
      if (!p) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      const d = detailPetisi(p);
      if (peran === "warga" && p.nomor === "KWL-2026-000377") {
        d.dukungan_saya = { tanggal: "2026-10-12T03:14:00Z", terima_kabar: true };
      }
      return json(d);
    },
  ],
];
