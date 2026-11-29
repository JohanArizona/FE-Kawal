import { petisi } from "../data";
import { butuhMasuk, galat, json, type Rute } from "../util";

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

      const p =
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
