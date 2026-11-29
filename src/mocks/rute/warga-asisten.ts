import { galat, json, type Rute } from "../util";

/**
 * Mock Asisten Petisi (pemilik: FE 2). Digabung ke ruteWarga. Publik, tanpa sesi.
 *  - Lebih dari 20 pertanyaan per sesi_anonim dalam satu jam -> 429 BATAS_ASISTEN
 *  - Pertanyaan berisi "rusak" -> 503 ASISTEN_TIDAK_TERSEDIA
 *  - Pertanyaan tentang dampak -> label_ai true dengan label_teks
 *  - Penilaian kedua untuk percakapan yang sama -> 409 PENILAIAN_SUDAH_ADA
 */

const g = globalThis as typeof globalThis & {
  __kawalAsisten?: Map<string, { sesi: string; dinilai: boolean }>;
  __kawalLajuAsisten?: Map<string, number[]>;
};
const percakapan = (g.__kawalAsisten ??= new Map<string, { sesi: string; dinilai: boolean }>());
const laju = (g.__kawalLajuAsisten ??= new Map<string, number[]>());

function jawab(q: string) {
  const t = q.toLowerCase();
  if (t.includes("dampak") || t.includes("dikabulkan"))
    return {
      jawaban:
        "Jika dikabulkan, iklan lowongan kerja tidak boleh lagi mencantumkan batas usia kecuali untuk jabatan yang mensyaratkannya, dan pencari kerja mendapat kanal pengaduan diskriminasi usia.",
      label_ai: true,
      rujukan: ["[ISI]", "[PREDIKSI]"],
    };
  if (t.includes("10.000") || t.includes("kapan") || t.includes("tenggat"))
    return {
      jawaban:
        "Petisi ini membutuhkan sekitar 126 dukungan lagi untuk mencapai 10.000. Dengan laju dukungan seminggu terakhir, ambang itu diperkirakan tercapai dalam 2 sampai 3 hari. Setelah itu instansi wajib menanggapi dalam 30 hari.",
      label_ai: false,
      rujukan: ["[STATUS]", "[PREDIKSI]"],
    };
  if (t.includes("siapa") || t.includes("instansi"))
    return {
      jawaban:
        "Petisi ini ditujukan kepada Kementerian Ketenagakerjaan, yang wajib menanggapi setelah petisi mencapai 10.000 dukungan.",
      label_ai: false,
      rujukan: ["[JUDUL]", "[STATUS]"],
    };
  return {
    jawaban:
      "Petisi ini meminta pemerintah melarang syarat batas usia pada iklan lowongan kerja yang tidak berkaitan dengan kemampuan kerja.",
    label_ai: false,
    rujukan: ["[JUDUL]", "[ISI]"],
  };
}

export const ruteAsisten: Rute[] = [
  [
    "POST",
    "/api/v1/petitions/:id/assistant",
    async ({ body }) => {
      const b = await body();
      const pertanyaan = String(b.pertanyaan ?? "").trim();
      const sesi = String(b.sesi_anonim ?? "");
      if (!pertanyaan || pertanyaan.length > 500 || !/^[\x21-\x7e]{16,64}$/.test(sesi))
        return galat(422, "VALIDASI_GAGAL", "Pertanyaan atau sesi_anonim tidak sah.");
      if (pertanyaan.toLowerCase().includes("rusak"))
        return galat(503, "ASISTEN_TIDAK_TERSEDIA", "Asisten sedang tidak tersedia.");
      const sekarang = Date.now();
      const riwayat = (laju.get(sesi) ?? []).filter((t: number) => sekarang - t < 3_600_000);
      if (riwayat.length >= 20) return galat(429, "BATAS_ASISTEN", "Lebih dari 20 pertanyaan per jam.");
      laju.set(sesi, [...riwayat, sekarang]);
      await new Promise((r) => setTimeout(r, 600));
      const id = crypto.randomUUID();
      percakapan.set(id, { sesi, dinilai: false });
      const j = jawab(pertanyaan);
      return json({ id, ...j, label_teks: j.label_ai ? "Jawaban AI, bukan sikap resmi pemerintah" : null });
    },
  ],
  [
    "POST",
    "/api/v1/assistant/:conversation_id/rating",
    async ({ params, body }) => {
      const p = percakapan.get(params.conversation_id);
      if (!p) return galat(404, "TIDAK_DITEMUKAN", "Percakapan tidak ditemukan.");
      const b = await body();
      if (b.sesi_anonim !== p.sesi) return galat(403, "AKSES_DITOLAK", "Bukan pemilik sesi percakapan.");
      if (!["membantu", "tidak_membantu"].includes(String(b.penilaian)))
        return galat(422, "VALIDASI_GAGAL", "Penilaian tidak sah.");
      if (p.dinilai) return galat(409, "PENILAIAN_SUDAH_ADA", "Jawaban ini sudah dinilai.");
      p.dinilai = true;
      return json({ id: params.conversation_id, penilaian: b.penilaian });
    },
  ],
];
