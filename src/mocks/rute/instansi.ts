import type { components } from "@/lib/api/schema";
import { berkasMock, butirAntrean, pdfContoh, petisiPetugas } from "../data-instansi";
import { butuhMasuk, galat, json, type Ctx, type Rute } from "../util";

type S = components["schemas"];

/**
 * Mock panel Petugas (/agency/*) dan aktivasi petugas. Pemilik: FE 1.
 * Data dan keadaan disimpan di memori (../data-instansi.ts), jadi alur draf -> terbit -> DPR bisa dicoba.
 */

const cari = (ctx: Ctx) => petisiPetugas.find((p) => p.id === ctx.params.id);
const etag = (v: number) => `"v${v}"`;

function cekPetugas(ctx: Ctx) {
  const tolak = butuhMasuk(ctx, "petugas");
  if (tolak) return { tolak };
  // Id "lintas-instansi" mensimulasikan petisi milik instansi lain.
  if (ctx.params.id === "lintas-instansi")
    return { tolak: galat(403, "AKSES_DITOLAK", "Anda tidak berhak mengakses data ini.") };
  const p = cari(ctx);
  if (!p) return { tolak: galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.") };
  return { p };
}

function draf(p: NonNullable<ReturnType<typeof cari>>): S["TanggapanDto"] {
  return (p.draf_tanggapan ??= {
    id: `${p.id}-d${Date.now()}`,
    instansi: p.instansi,
    status: "draf",
    sikap: null,
    penjelasan: null,
    versi_draf: 0,
    diubah_pada: new Date().toISOString(),
    terbit_pada: null,
    lampiran: [],
  });
}

export const ruteInstansi: Rute[] = [
  // SCR-P01. Token "kedaluwarsa" atau "dipakai" -> TOKEN_TIDAK_SAH, token lain diterima.
  [
    "GET",
    "/api/v1/staff/activate",
    (ctx) => {
      const token = ctx.query.get("token") ?? "";
      if (!token || ["kedaluwarsa", "dipakai"].includes(token))
        return galat(400, "TOKEN_TIDAK_SAH", "Tautan aktivasi tidak dikenal, sudah dipakai, atau kedaluwarsa.");
      const undangan: S["InfoUndanganDto"] = {
        nama: "Dewi Saraswati",
        email: "dewi.saraswati@kemnaker.go.id",
        instansi: { kode: "kemnaker", nama: "Kementerian Ketenagakerjaan" },
        kedaluwarsa_pada: new Date(Date.now() + 3 * 86_400_000).toISOString(),
      };
      return json(undangan);
    },
  ],
  [
    "POST",
    "/api/v1/staff/activate",
    async ({ body }) => {
      const b = await body();
      const token = String(b.token ?? "");
      const sandi = String(b.sandi ?? "");
      if (!token || ["kedaluwarsa", "dipakai"].includes(token))
        return galat(
          400,
          "TOKEN_TIDAK_SAH",
          "Tautan aktivasi tidak dikenal, sudah dipakai, atau kedaluwarsa.",
        );
      if (sandi.length < 12 || !/[A-Za-z]/.test(sandi) || !/\d/.test(sandi))
        return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", {
          isian: [{ isian: "sandi", pesan: "Kata sandi minimal 12 karakter dan berisi huruf serta angka." }],
        });
      return new Response(null, { status: 204 });
    },
  ],

  // SCR-P04 Kotak masuk, urut tenggat terdekat, berkursor.
  [
    "GET",
    "/api/v1/agency/inbox",
    (ctx) => {
      const tolak = butuhMasuk(ctx, "petugas");
      if (tolak) return tolak;
      const status = ctx.query.get("status");
      const sah = ["menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr", "tidak_dibahas", "selesai"];
      if (status && !sah.includes(status)) return galat(422, "VALIDASI_GAGAL", "Status tidak dikenal.");
      const data = petisiPetugas
        .filter((p) => !status || p.status === status)
        .sort((a, b) => (a.tenggat_tanggapan ?? "").localeCompare(b.tenggat_tanggapan ?? ""))
        .map(butirAntrean);
      const mulai = Math.max(0, Number(ctx.query.get("after") ?? 0) || 0);
      const per = Math.min(50, Math.max(1, Number(ctx.query.get("limit") ?? 20) || 20));
      return json({
        data: data.slice(mulai, mulai + per),
        meta: { kursor_berikut: mulai + per < data.length ? String(mulai + per) : null },
      });
    },
  ],

  // SCR-P05 Detail petisi petugas. ETag berisi versi draf bila ada.
  [
    "GET",
    "/api/v1/agency/petitions/:id",
    (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      return json(p, 200, p!.draf_tanggapan ? { ETag: etag(p!.draf_tanggapan.versi_draf) } : undefined);
    },
  ],

  // SCR-P06 Simpan draf dengan If-Match.
  [
    "PUT",
    "/api/v1/agency/petitions/:id/response",
    async (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      if (!["menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"].includes(p!.status))
        return galat(409, "TRANSISI_TIDAK_SAH", "Petisi ini tidak dapat ditanggapi.");
      const ada = !!p!.draf_tanggapan;
      const cocok = ctx.req.headers.get("If-Match");
      if (ada && cocok !== etag(p!.draf_tanggapan!.versi_draf))
        return galat(
          412,
          "VERSI_BERUBAH",
          "Draf sudah diubah di tempat lain. Muat ulang untuk melihat versi terbaru.",
        );
      const b = await ctx.body();
      const d = draf(p!);
      if (b.sikap !== undefined) d.sikap = (b.sikap as string | null) || null;
      if (b.penjelasan !== undefined) d.penjelasan = (b.penjelasan as string | null) ?? null;
      if (d.penjelasan && d.penjelasan.length > 5000)
        return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", {
          isian: [{ isian: "penjelasan", pesan: "Penjelasan maksimal 5.000 karakter." }],
        });
      d.versi_draf += 1;
      d.diubah_pada = new Date().toISOString();
      return json(d, ada ? 200 : 201, { ETag: etag(d.versi_draf) });
    },
  ],

  // SCR-P07 Terbitkan tanggapan (Idempotency-Key wajib).
  [
    "POST",
    "/api/v1/agency/petitions/:id/response/publish",
    (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      if (!ctx.req.headers.get("Idempotency-Key"))
        return galat(400, "IDEMPOTENCY_KEY_WAJIB", "Header Idempotency-Key wajib diisi.");
      const d = p!.draf_tanggapan;
      if (!d) return galat(409, "TRANSISI_TIDAK_SAH", "Belum ada draf tanggapan.");
      const isian = [];
      if (!d.sikap) isian.push({ isian: "sikap", pesan: "Pilih sikap instansi." });
      if ((d.penjelasan ?? "").trim().length < 300)
        isian.push({ isian: "penjelasan", pesan: "Penjelasan minimal 300 karakter." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", { isian });
      const sekarang = new Date().toISOString();
      for (const t of p!.riwayat_tanggapan) if (t.status === "terbit") t.status = "digantikan";
      const terbit: S["TanggapanDto"] = {
        ...d,
        status: "terbit",
        terbit_pada: sekarang,
        diubah_pada: sekarang,
      };
      p!.riwayat_tanggapan = [terbit, ...p!.riwayat_tanggapan];
      p!.draf_tanggapan = null;
      p!.permintaan_ulang = null;
      if (p!.status === "menunggu_tanggapan") {
        p!.status = "ditanggapi";
        p!.linimasa.push({
          peristiwa: "tanggapan_terbit",
          dari: "menunggu_tanggapan",
          ke: "ditanggapi",
          waktu: sekarang,
          data: null,
        });
      }
      p!.lewat_tenggat = false;
      p!.sisa_hari = null;
      return json(terbit);
    },
  ],

  // Lampiran PDF draf (maks 3, <= 10 MiB).
  [
    "POST",
    "/api/v1/agency/petitions/:id/response/attachments",
    async (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      let berkas: File | null = null;
      try {
        const f = (await ctx.req.clone().formData()).get("berkas");
        berkas = f instanceof File ? f : null;
      } catch {
        berkas = null;
      }
      if (!berkas) return galat(422, "VALIDASI_GAGAL", "Berkas wajib diunggah.");
      if (berkas.size > 10 * 1024 * 1024)
        return galat(413, "BERKAS_TERLALU_BESAR", "Ukuran berkas maksimal 10 MB.");
      const isi = new Uint8Array(await berkas.arrayBuffer());
      if (new TextDecoder().decode(isi.slice(0, 5)) !== "%PDF-")
        return galat(422, "BERKAS_TIDAK_DIDUKUNG", "Lampiran harus berupa PDF.");
      const d = draf(p!);
      if (d.lampiran.length >= 3) return galat(422, "VALIDASI_GAGAL", "Maksimal 3 lampiran.");
      const id = crypto.randomUUID();
      berkasMock.set(id, { nama: berkas.name, isi, tipe: "application/pdf" });
      const l: S["LampiranTanggapanDto"] = {
        id,
        nama: berkas.name,
        ukuran: berkas.size,
        urutan: d.lampiran.length + 1,
        tautan: `/api/v1/files/${id}`,
      };
      d.lampiran.push(l);
      return json(l, 201);
    },
  ],
  [
    "DELETE",
    "/api/v1/agency/petitions/:id/response/attachments/:attachment_id",
    (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      const d = p!.draf_tanggapan;
      const i = d?.lampiran.findIndex((l) => l.id === ctx.params.attachment_id) ?? -1;
      if (!d || i < 0) return galat(404, "TIDAK_DITEMUKAN", "Lampiran tidak ditemukan.");
      d.lampiran.splice(i, 1);
      d.lampiran.forEach((l, n) => (l.urutan = n + 1));
      return new Response(null, { status: 204 });
    },
  ],

  // SCR-P08 Tahap DPR.
  [
    "POST",
    "/api/v1/agency/petitions/:id/dpr",
    async (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      if (p!.status !== "ditanggapi" || !p!.dipertimbangkan_dpr)
        return galat(409, "TRANSISI_TIDAK_SAH", "Petisi belum ditanggapi atau tidak berlabel DPR.");
      const b = await ctx.body();
      const keputusan = String(b.keputusan ?? "");
      const sekarang = new Date().toISOString();
      const alat = typeof b.alat_kelengkapan === "string" ? b.alat_kelengkapan.trim() : "";
      const catatan = typeof b.catatan === "string" ? b.catatan.trim() : "";
      const isian: { isian: string; pesan: string }[] = [];
      if ((keputusan === "dijadwalkan" || alat) && (alat.length < 2 || alat.length > 120))
        isian.push({ isian: "alat_kelengkapan", pesan: "Isi alat kelengkapan DPR, 2 sampai 120 karakter." });
      if (catatan.length > 1000) isian.push({ isian: "catatan", pesan: "Catatan maksimal 1.000 karakter." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", { isian });
      const tambahan = { alat_kelengkapan: alat || null, catatan: catatan || null };
      if (keputusan === "dijadwalkan") {
        const tanggal = String(b.tanggal ?? "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal))
          return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", {
            isian: [{ isian: "tanggal", pesan: "Isi tanggal jadwal pembahasan." }],
          });
        p!.pembahasan_dpr = {
          status: "dijadwalkan",
          tanggal_pembahasan: tanggal,
          diubah_pada: sekarang,
          alasan: null,
          tautan_hasil: null,
          ...tambahan,
        };
        p!.status = "dijadwalkan_dpr";
      } else if (keputusan === "tidak_dibahas") {
        const alasan = String(b.alasan ?? "").trim();
        if (alasan.length < 10 || alasan.length > 1000)
          return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", {
            isian: [{ isian: "alasan", pesan: "Alasan 10 sampai 1.000 karakter." }],
          });
        p!.pembahasan_dpr = {
          status: "tidak_dibahas",
          tanggal_pembahasan: null,
          diubah_pada: sekarang,
          alasan,
          tautan_hasil: null,
          ...tambahan,
        };
        p!.status = "tidak_dibahas";
      } else {
        return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", {
          isian: [{ isian: "keputusan", pesan: "Pilih keputusan DPR." }],
        });
      }
      p!.linimasa.push({
        peristiwa: "tahap_dpr",
        dari: "ditanggapi",
        ke: p!.status,
        waktu: sekarang,
        data: null,
      });
      return json(p!.pembahasan_dpr);
    },
  ],
  [
    "POST",
    "/api/v1/agency/petitions/:id/dpr/result",
    async (ctx) => {
      const { tolak, p } = cekPetugas(ctx);
      if (tolak) return tolak;
      if (p!.status !== "dijadwalkan_dpr" || !p!.pembahasan_dpr)
        return galat(409, "TRANSISI_TIDAK_SAH", "Petisi belum dijadwalkan untuk dibahas DPR.");
      const b = await ctx.body();
      const tautan = String(b.tautan ?? "");
      const isian = [];
      if (!/^https:\/\/\S+\.\S+/.test(tautan))
        isian.push({ isian: "tautan", pesan: "Tautan harus diawali https://." });
      if ((p!.pembahasan_dpr.tanggal_pembahasan ?? "9999") > new Date().toISOString().slice(0, 10))
        isian.push({ isian: "tautan", pesan: "Hasil baru bisa dicatat setelah tanggal pembahasan lewat." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Data tidak valid.", { isian });
      const sekarang = new Date().toISOString();
      p!.pembahasan_dpr = {
        ...p!.pembahasan_dpr,
        status: "selesai",
        tautan_hasil: tautan,
        diubah_pada: sekarang,
      };
      p!.status = "selesai";
      p!.linimasa.push({
        peristiwa: "hasil_dpr",
        dari: "dijadwalkan_dpr",
        ke: "selesai",
        waktu: sekarang,
        data: null,
      });
      return json(p!.pembahasan_dpr);
    },
  ],

  // Berkas lampiran (dari unggahan mock atau contoh PDF untuk id lain).
  [
    "GET",
    "/api/v1/files/:id",
    ({ params }) => {
      const b = berkasMock.get(params.id);
      const isi = b?.isi ?? pdfContoh("Contoh lampiran tanggapan Kawal");
      return new Response(isi as BodyInit, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${b?.nama ?? "lampiran.pdf"}"`,
        },
      });
    },
  ],
];
