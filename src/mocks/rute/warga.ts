import { instansi, kategori, petisi } from "../data";
import { butuhMasuk, galat, json, type Rute } from "../util";
import { ruteAsisten } from "./warga-asisten";
import { ruteDiskusi } from "./warga-diskusi";
import { ruteDraf } from "./warga-draf";
import { petisiSaya, tautanDraf, tokenAcak } from "./warga-toko";

/**
 * Buat petisi (POST /petitions, multipart):
 *  - judul berisi "batas petisi" atau sudah ada 3 petisi draf/menunggu -> 409 BATAS_PETISI
 *  - gambar > 2 MiB -> 413 BERKAS_TERLALU_BESAR, selain JPG/PNG -> 422 BERKAS_TIDAK_DIDUKUNG
 * Petisi mirip (GET /petitions/similar): cocok bila ada kata judul (>= 4 huruf) yang sama.
 */

const MIB = 1024 * 1024;

function kataPenting(s: string) {
  return new Set(
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4),
  );
}

/** Contoh petisi ditolak supaya panel mirip bisa menampilkan alasan penolakan. */
const DITOLAK_MIRIP = {
  id: "0193b000-0000-7000-8000-000000000201",
  nomor: "KWL-2026-000377",
  judul: "Batas usia CPNS dinaikkan menjadi 40 tahun",
  status: "ditolak",
  alasan_tolak: ["tidak_jelas"],
  jumlah_dukungan: 0,
  dipertimbangkan_dpr: false,
  gambar_utama: null,
  kategori: kategori[4],
  instansi: instansi[5],
  tanggal_aktif: null,
  tanggal_tutup: null,
};

/**
 * Mock area warga (/me, buat petisi, dukungan, komentar, asisten). Pemilik: FE 2.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 *
 * Dukungan (POST /petitions/:id/supports). :id menerima UUID atau nomor publik (lihat catatan di TombolDukung).
 *  - KWL-2026-000318 dianggap petisi buatan warga dummy -> 409 PEMBUAT_TIDAK_BOLEH
 *  - status ditutup/ditolak/selesai                      -> 409 PETISI_TIDAK_MENERIMA_DUKUNGAN
 *  - dukungan kedua untuk petisi yang sama               -> 409 SUDAH_MENDUKUNG
 *  - Idempotency-Key yang sama membalas hasil yang sama (tidak berlipat)
 */

const toko = globalThis as typeof globalThis & {
  __kawalDukungan?: Map<string, string>;
  __kawalIdempoten?: Map<string, { status: number; body: unknown }>;
  __kawalLajuDukung?: number[];
};
/** nomor petisi -> waktu dukungan */
const dukungan = (toko.__kawalDukungan ??= new Map());
const idempoten = (toko.__kawalIdempoten ??= new Map());
const laju = (toko.__kawalLajuDukung ??= []);

const PETISI_SAYA = "KWL-2026-000318";
const MENERIMA = new Set(["aktif", "menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"]);
const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const ruteWarga: Rute[] = [
  ...ruteDraf,
  ...ruteDiskusi,
  ...ruteAsisten,
  [
    "GET",
    "/api/v1/petitions/similar",
    (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const judul = (ctx.query.get("title") ?? "").replace(/\s+/g, " ").trim();
      if (judul.length < 10 || judul.length > 80)
        return galat(422, "VALIDASI_GAGAL", "Judul harus 10 sampai 80 karakter.", {
          isian: [
            { isian: "title", aturan: judul.length < 10 ? "min_10" : "maks_80", pesan: "Judul tidak sah." },
          ],
        });
      const kata = kataPenting(judul);
      const calon = [
        ...petisi.map((p, n) => ({
          ...p,
          id: `0193b000-0000-7000-8000-0000000003${String(n).padStart(2, "0")}`,
          alasan_tolak: null,
        })),
        DITOLAK_MIRIP,
      ];
      const data = calon
        .map((p) => {
          const sama = [...kataPenting(p.judul)].filter((w) => kata.has(w)).length;
          return { ...p, skor: Math.min(1, sama / Math.max(1, kata.size)) };
        })
        .filter((p) => p.skor > 0)
        .sort((a, b) => b.skor - a.skor || b.jumlah_dukungan - a.jumlah_dukungan)
        .slice(0, 5);
      return json({ data });
    },
  ],
  [
    "POST",
    "/api/v1/petitions",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      let fd: FormData;
      try {
        fd = await ctx.req.formData();
      } catch {
        return galat(422, "VALIDASI_GAGAL", "Body harus multipart/form-data.");
      }
      const judul = String(fd.get("judul") ?? "").trim();
      const isi = String(fd.get("isi") ?? "").trim();
      const kodeKategori = String(fd.get("kategori") ?? "");
      const kodeInstansi = String(fd.get("instansi") ?? "");
      const gambar = fd.getAll("gambar").filter((g): g is File => typeof g !== "string");

      const isian: { isian: string; aturan: string; pesan: string }[] = [];
      if (judul.length < 10 || judul.length > 80)
        isian.push({ isian: "judul", aturan: "panjang", pesan: "Judul harus 10 sampai 80 karakter." });
      if (isi.length < 100 || isi.length > 3000)
        isian.push({ isian: "isi", aturan: "panjang", pesan: "Isi harus 100 sampai 3.000 karakter." });
      const kat = kategori.find((x) => x.kode === kodeKategori);
      const ins = instansi.find((x) => x.kode === kodeInstansi);
      if (!kat) isian.push({ isian: "kategori", aturan: "dikenal", pesan: "Kategori tidak dikenal." });
      if (!ins) isian.push({ isian: "instansi", aturan: "dikenal", pesan: "Instansi tidak dikenal." });
      if (gambar.length > 3) isian.push({ isian: "gambar", aturan: "maks_3", pesan: "Maksimal 3 gambar." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", { isian });

      for (const g of gambar) {
        if (!["image/jpeg", "image/png"].includes(g.type))
          return galat(422, "BERKAS_TIDAK_DIDUKUNG", `${g.name} bukan gambar JPG atau PNG.`);
        if (g.size > 2 * MIB) return galat(413, "BERKAS_TERLALU_BESAR", `${g.name} lebih dari 2 MB.`);
      }

      const terbuka = petisiSaya.filter((p) => ["draf", "menunggu_pemeriksaan"].includes(p.status)).length;
      if (terbuka >= 3 || judul.toLowerCase().includes("batas petisi"))
        return galat(
          409,
          "BATAS_PETISI",
          "Anda sudah memiliki 3 petisi berstatus Draf atau Menunggu Pemeriksaan.",
        );

      const id = crypto.randomUUID();
      const nomor = `KWL-2026-${String(500 + petisiSaya.length).padStart(6, "0")}`;
      const token = tokenAcak();
      petisiSaya.unshift({
        id,
        nomor,
        judul,
        isi,
        status: "draf",
        kategori: kat!,
        instansi: ins!,
        jumlah_dukungan: 0,
        jumlah_pendukung_awal: 0,
        pendukung_awal_lain: 0,
        dipertimbangkan_dpr: false,
        gambar_utama: null,
        dibuat_pada: new Date().toISOString(),
        tanggal_aktif: null,
        tanggal_tutup: null,
        penolakan: null,
        token_draf: token,
        tautan_draf: tautanDraf(token),
        kedaluwarsa_pada: new Date(Date.now() + 30 * 86_400_000).toISOString(),
      });
      return json({ id, nomor, status: "draf", token_draf: token, tautan_draf: tautanDraf(token) }, 201);
    },
  ],
  [
    "POST",
    "/api/v1/petitions/:id/supports",
    async (ctx) => {
      const belum = butuhMasuk(ctx, "warga");
      if (belum) return belum;
      const kunci = ctx.req.headers.get("idempotency-key");
      if (!kunci) return galat(400, "IDEMPOTENCY_KEY_WAJIB", "Header Idempotency-Key wajib dikirim.");
      if (!POLA_UUID.test(kunci)) return galat(422, "VALIDASI_GAGAL", "Idempotency-Key harus UUID.");
      const ulang = idempoten.get(kunci);
      if (ulang) return json(ulang.body, ulang.status);

      const sekarang = Date.now();
      while (laju.length && sekarang - laju[0] > 60_000) laju.shift();
      if (laju.length >= 30)
        return galat(429, "BATAS_LAJU", "Terlalu banyak dukungan dalam satu menit. Coba lagi sebentar lagi.");
      laju.push(sekarang);

      // Kontrak memakai UUID (DetailPetisiDto.id); nomor tetap diterima supaya data lama tidak rusak.
      const p =
        petisi.find((x) => x.id === ctx.params.id) ??
        petisi.find((x) => x.nomor === ctx.params.id) ??
        (POLA_UUID.test(ctx.params.id) ? petisi[0] : undefined);
      if (!p) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      if (p.nomor === PETISI_SAYA)
        return galat(409, "PEMBUAT_TIDAK_BOLEH", "Pembuat tidak dapat mendukung petisinya sendiri.");
      if (!MENERIMA.has(p.status))
        return galat(409, "PETISI_TIDAK_MENERIMA_DUKUNGAN", "Petisi ini sudah tidak menerima dukungan.");
      const sudah = dukungan.get(p.nomor);
      if (sudah)
        return galat(409, "SUDAH_MENDUKUNG", "Anda sudah mendukung petisi ini.", { tanggal_dukungan: sudah });

      dukungan.set(p.nomor, new Date().toISOString());
      const jumlah = p.jumlah_dukungan + 1;
      const body = {
        petisi_id: POLA_UUID.test(ctx.params.id) ? ctx.params.id : crypto.randomUUID(),
        jumlah_dukungan: jumlah,
        status: p.status === "aktif" && jumlah >= 10_000 ? "menunggu_tanggapan" : p.status,
        dipertimbangkan_dpr: jumlah >= 100_000,
        tenggat_tanggapan:
          p.status === "aktif" && jumlah >= 10_000
            ? new Date(sekarang + 30 * 86_400_000).toISOString()
            : null,
      };
      idempoten.set(kunci, { status: 201, body });
      return json(body, 201);
    },
  ],
];
