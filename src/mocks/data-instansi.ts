import type { components } from "@/lib/api/schema";
import { instansi, kategori } from "./data";
import { sebaranPublik } from "./data-detail";

type S = components["schemas"];

/**
 * Data dummy panel Petugas (SCR-P04 sampai P08). Pemilik: FE 1.
 * Disimpan di memori server mock supaya alur simpan draf, lampiran, terbitkan, dan tahap DPR
 * bisa dicoba berurutan. Data kembali ke awal saat server dev dimulai ulang.
 *
 * Petugas dummy (profil.petugas) milik Kementerian Ketenagakerjaan.
 */

const k = (kode: string) => kategori.find((x) => x.kode === kode)!;
const kemnaker = instansi.find((x) => x.kode === "kemnaker")!;
const hari = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

export type PetisiPetugas = S["DetailPetisiPetugasDto"];

function buat(
  no: number,
  judul: string,
  status: string,
  jumlah: number,
  opsi: Partial<PetisiPetugas> & { ambangHariLalu?: number },
): PetisiPetugas {
  const ambang = hari(-(opsi.ambangHariLalu ?? 10));
  // Tenggat jatuh pukul 23.59.59 WIB (16.59.59 UTC) di hari ke-30 setelah ambang.
  const tenggat = `${new Date(Date.parse(ambang) + 30 * 86_400_000).toISOString().slice(0, 10)}T16:59:59Z`;
  const sisa = Math.ceil((Date.parse(tenggat) - Date.now()) / 86_400_000);
  const id = `0193a7f2-6000-7000-8000-${String(no).padStart(12, "0")}`;
  const aktif = new Date(Date.parse(ambang) - 70 * 86_400_000).toISOString();
  return {
    id,
    nomor: `KWL-2026-${String(500 + no).padStart(6, "0")}`,
    judul,
    isi: `${judul}. Banyak warga terdampak dan belum ada aturan yang menyelesaikan masalah ini.\n\nKami meminta Kementerian Ketenagakerjaan menerbitkan kebijakan yang jelas, menetapkan tenggat pelaksanaan, dan melaporkan perkembangannya kepada publik setiap tiga bulan.`,
    kategori: k("ketenagakerjaan"),
    instansi: kemnaker,
    status,
    jumlah_dukungan: jumlah,
    dipertimbangkan_dpr: jumlah >= 100_000,
    lewat_tenggat: status === "menunggu_tanggapan" && sisa < 0,
    gambar: [],
    sebaran: sebaranPublik(jumlah).data,
    linimasa: [
      { peristiwa: "disetujui", dari: "menunggu_pemeriksaan", ke: "aktif", waktu: aktif, data: null },
      { peristiwa: "ambang_10000", dari: "aktif", ke: "menunggu_tanggapan", waktu: ambang, data: null },
    ],
    riwayat_tanggapan: [],
    ringkasan_diskusi: {
      jumlah_komentar: 42,
      komentar_teratas: [
        {
          id: `${id}-k1`,
          penulis_nama: "Budi H.",
          penulis_provinsi: "DKI Jakarta",
          label_pendukung: true,
          jumlah_bermanfaat: 24,
          dibuat_pada: hari(-2),
          isi: "Saya mengalami langsung masalah ini. Semoga instansi segera memberi kepastian aturan.",
        },
        {
          id: `${id}-k2`,
          penulis_nama: "Sari W.",
          penulis_provinsi: "Jawa Timur",
          label_pendukung: true,
          jumlah_bermanfaat: 11,
          dibuat_pada: hari(-1),
          isi: "Mohon tanggapannya disertai jadwal yang jelas, bukan hanya janji akan dikaji.",
        },
      ],
    },
    draf_tanggapan: null,
    pembahasan_dpr: null,
    sisa_hari: status === "menunggu_tanggapan" ? sisa : null,
    tanggal_aktif: aktif,
    tanggal_ambang: ambang,
    tanggal_tutup: new Date(Date.parse(aktif) + 182 * 86_400_000).toISOString(),
    tenggat_tanggapan: tenggat,
    ...opsi,
  };
}

function tanggapanTerbit(p: PetisiPetugas, sikap: string, hariLalu: number): S["TanggapanDto"] {
  return {
    id: `${p.id}-t1`,
    instansi: kemnaker,
    status: "terbit",
    sikap,
    versi_draf: 3,
    diubah_pada: hari(-hariLalu),
    terbit_pada: hari(-hariLalu),
    penjelasan:
      "Kementerian Ketenagakerjaan telah mengkaji tuntutan petisi ini bersama serikat pekerja, asosiasi pengusaha, dan pemerintah daerah. Kami akan menerbitkan surat edaran menteri paling lambat bulan depan sebagai dasar pengawasan, lalu menyusun peraturan menteri yang lebih rinci pada triwulan pertama 2027. Pengawas ketenagakerjaan di setiap provinsi akan menerima panduan pemeriksaan, dan warga dapat melapor melalui kanal pengaduan resmi. Perkembangan pelaksanaan akan kami umumkan setiap tiga bulan di situs resmi kementerian.",
    lampiran: [],
  };
}

function mulai(): PetisiPetugas[] {
  const a = buat(1, "Wajibkan sertifikasi halal gratis bagi UMKM", "menunggu_tanggapan", 11_204, {
    ambangHariLalu: 31,
  });
  const b = buat(2, "Larang pemotongan upah pekerja magang", "menunggu_tanggapan", 12_480, {
    ambangHariLalu: 14,
  });
  b.draf_tanggapan = {
    id: `${b.id}-d1`,
    instansi: kemnaker,
    status: "draf",
    sikap: "dipertimbangkan",
    versi_draf: 2,
    diubah_pada: hari(-1),
    terbit_pada: null,
    penjelasan: "Kami sedang mengkaji aturan pemagangan bersama dinas tenaga kerja provinsi.",
    lampiran: [],
  };
  const c = buat(3, "Wajibkan perusahaan menyediakan tempat penitipan anak", "menunggu_tanggapan", 10_032, {
    ambangHariLalu: 2,
  });
  const d = buat(4, "Naikkan upah minimum pekerja kontrak", "ditanggapi", 18_930, { ambangHariLalu: 40 });
  d.riwayat_tanggapan = [tanggapanTerbit(d, "ditindaklanjuti", 12)];
  const e = buat(5, "Batasi kerja lembur maksimal 3 jam per hari", "ditanggapi", 104_512, {
    ambangHariLalu: 60,
  });
  e.dipertimbangkan_dpr = true;
  e.riwayat_tanggapan = [tanggapanTerbit(e, "dipertimbangkan", 27)];
  const f = buat(6, "Perluas jaminan kehilangan pekerjaan bagi pekerja harian", "dijadwalkan_dpr", 121_870, {
    ambangHariLalu: 80,
  });
  f.dipertimbangkan_dpr = true;
  f.riwayat_tanggapan = [tanggapanTerbit(f, "dipertimbangkan", 45)];
  f.pembahasan_dpr = {
    status: "dijadwalkan",
    tanggal_pembahasan: hari(-3).slice(0, 10),
    diubah_pada: hari(-20),
    alasan: null,
    tautan_hasil: null,
    alat_kelengkapan: "Komisi IX",
    catatan:
      "Petisi masuk agenda rapat dengar pendapat Komisi IX bersama Kementerian Ketenagakerjaan dan BPJS Ketenagakerjaan.",
  };
  // Admin meminta tanggapan ulang: tanggapan lama digantikan, status kembali menunggu, tenggat baru 14 hari.
  const g = buat(
    7,
    "Wajibkan kontrak kerja tertulis untuk pekerja rumah tangga",
    "menunggu_tanggapan",
    15_662,
    {
      ambangHariLalu: 38,
    },
  );
  const lama = tanggapanTerbit(g, "dipertimbangkan", 9);
  g.riwayat_tanggapan = [{ ...lama, status: "digantikan" }];
  const diminta = hari(-4);
  const tenggatUlang = `${new Date(Date.parse(diminta) + 14 * 86_400_000).toISOString().slice(0, 10)}T16:59:59Z`;
  g.permintaan_ulang = {
    alasan:
      "Tanggapan belum menjawab tuntutan utama petisi tentang kewajiban kontrak tertulis dan belum menyebut tenggat pelaksanaan. Mohon jelaskan langkah konkret beserta jadwalnya.",
    diminta_pada: diminta,
    tenggat: tenggatUlang,
  };
  g.tenggat_tanggapan = tenggatUlang;
  g.sisa_hari = Math.ceil((Date.parse(tenggatUlang) - Date.now()) / 86_400_000);
  g.lewat_tenggat = false;
  g.linimasa.push(
    {
      peristiwa: "tanggapan_terbit",
      dari: "menunggu_tanggapan",
      ke: "ditanggapi",
      waktu: lama.terbit_pada!,
      data: null,
    },
    {
      peristiwa: "minta_tanggapan_ulang",
      dari: "ditanggapi",
      ke: "menunggu_tanggapan",
      waktu: diminta,
      data: null,
    },
  );
  return [a, b, c, d, e, f, g];
}

const g = globalThis as unknown as { __kawalPetisiPetugas?: PetisiPetugas[] };
/** Penyimpanan dalam memori (bertahan selama proses dev berjalan). */
export const petisiPetugas: PetisiPetugas[] = (g.__kawalPetisiPetugas ??= mulai());

export function butirAntrean(p: PetisiPetugas): S["ButirAntreanInstansiDto"] {
  return {
    id: p.id,
    nomor: p.nomor,
    judul: p.judul,
    kategori: p.kategori,
    instansi: p.instansi,
    status: p.status,
    jumlah_dukungan: p.jumlah_dukungan,
    dipertimbangkan_dpr: p.dipertimbangkan_dpr,
    lewat_tenggat: p.lewat_tenggat,
    ada_draf: !!p.draf_tanggapan,
    sisa_hari: p.sisa_hari ?? null,
    tanggal_ambang: p.tanggal_ambang ?? null,
    tenggat_tanggapan: p.tenggat_tanggapan ?? null,
  };
}

/** Lampiran yang diunggah ke mock, disajikan lewat GET /api/v1/files/{id}. */
export const berkasMock = new Map<string, { nama: string; isi: Uint8Array; tipe: string }>();

/** PDF satu halaman sederhana untuk contoh unduhan lampiran. */
export function pdfContoh(judul: string) {
  const teks = judul.replace(/[()\\]/g, "");
  const isi = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${44 + teks.length}>>stream\nBT /F1 18 Tf 72 760 Td (${teks}) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  return new TextEncoder().encode(isi);
}
