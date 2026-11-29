import { detailPetisi, instansi, kategori, statistik } from "../data";
import { berandaPublik as beranda, petisiDitanggapi, petisiPublik as petisi } from "../data-publik";
import { galat, json, type Rute } from "../util";

/**
 * Mock endpoint publik (beranda, petisi, referensi). Pemilik: FE 1.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 */
export const rutePublik: Rute[] = [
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
