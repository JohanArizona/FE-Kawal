import type { components } from "@/lib/api/schema";
import { instansi, kategori, statistik } from "../data";
import { detailPublik, linimasaPublik, petisiDitolak, sebaranPublik } from "../data-detail";
import {
  berandaPublik as beranda,
  dukunganSaya,
  feedWarga,
  petisiDitanggapi,
  petisiPublik as petisi,
  petisiSaya,
} from "../data-publik";
import { butuhMasuk, galat, json, type Rute } from "../util";

type S = components["schemas"];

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
  // SCR-I03 Rapor instansi. Angka mengikuti contoh Figma, ditambah instansi tanpa kewajiban.
  [
    "GET",
    "/api/v1/agencies/report",
    () => {
      const r = (
        kode: string,
        wajib: number,
        tepat: number,
        lewat: number,
        jalan: number,
        telat: number | null,
      ) => ({
        instansi: instansi.find((x) => x.kode === kode)!,
        wajib_dijawab: wajib,
        tepat_waktu: tepat,
        lewat_tenggat: lewat,
        masih_berjalan: jalan,
        rata_hari_terlambat: telat,
      });
      const data: S["RaporInstansiDto"][] = [
        r("kemenkes", 8, 7, 0, 1, null),
        r("klh", 5, 5, 0, 0, null),
        r("kemenhub", 4, 3, 1, 0, 2.5),
        r("kemnaker", 3, 1, 1, 1, 9),
        r("kemendikdasmen", 2, 0, 2, 0, 4.4),
        r("kemenpanrb", 0, 0, 0, 0, null),
      ];
      return json({ data } satisfies S["DaftarRaporInstansiDto"]);
    },
  ],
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
    "/api/v1/petitions/rejected",
    ({ query }) => {
      const page = Math.max(1, Number(query.get("page") ?? 1));
      const per = Math.min(50, Math.max(1, Number(query.get("per_page") ?? 12)));
      const data = petisiDitolak.map((p) => ({
        id: p.id,
        nomor: p.nomor,
        judul: p.judul,
        tanggal_ditolak: p.tanggal_ditolak,
        alasan: p.alasan,
        alasan_teks: p.alasan_teks,
        gambar_utama: p.gambar_utama,
      }));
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
      const d = detailPublik(params.number, peran);
      if (!d) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      return json(d);
    },
  ],
  [
    "GET",
    "/api/v1/petitions/:number/distribution",
    ({ params }) => {
      const d = detailPublik(params.number, null);
      if (!d) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      if (d.status === "ditolak") return json({ data: [], total: 0 });
      return json(sebaranPublik(d.jumlah_dukungan));
    },
  ],
  [
    "GET",
    "/api/v1/petitions/:number/timeline",
    ({ params }) => {
      const d = detailPublik(params.number, null);
      if (!d) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      return json(linimasaPublik(d));
    },
  ],
];
