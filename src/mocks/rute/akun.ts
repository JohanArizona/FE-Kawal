import { profil } from "../data";
import { butuhMasuk, denganCookie, galat, hapusSesi, json, setSesi, type Peran, type Rute } from "../util";
import { notifikasi } from "./warga-toko";

/**
 * Mock autentikasi warga dan staf. Pemilik: FE 2.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 *
 * Cara mencoba keadaan galat pendaftaran (mode mock):
 *  - NIK berawalan 9999            -> 409 NIK_TERDAFTAR
 *  - NIK berawalan 1111            -> 422 NIK_TIDAK_COCOK
 *  - NIK dengan kode provinsi < 11 -> 422 NIK_FORMAT_SALAH
 *  - email berisi "terpakai"       -> 409 EMAIL_TERPAKAI
 *  - email berisi "batas"          -> 429 BATAS_LAJU
 *  - KTP: NIK hasil OCR berbeda dengan NIK isian -> 422 OCR_TIDAK_COCOK
 *  - Swafoto: jarak deskriptor > 0,6 atau liveness gagal -> 422 WAJAH_TIDAK_COCOK, 3 kali -> VERIFIKASI_TERKUNCI
 *  - email berisi "+lolos" melewati pencocokan OCR dan wajah (untuk mencoba alur tanpa KTP-el asli)
 *  - OTP benar 123456, OTP 000000 -> OTP_KEDALUWARSA, salah 3 kali -> OTP_TERKUNCI
 * Data pendaftaran disimpan di memori proses dan hilang saat server dev dimulai ulang
 * (sama seperti pendaftaran sungguhan yang kedaluwarsa, dibalas 404).
 */

type Pendaftaran = {
  nik: string;
  nama: string;
  email: string;
  tahap: "data" | "ktp" | "otp";
  ktp?: number[];
  gagalWajah: number;
  kunciSampai?: number;
  kedaluwarsa: number;
};

type CatatanOtp = { salah: number; terakhirKirim: number; kunciSampai?: number };

const toko = globalThis as typeof globalThis & {
  __kawalPendaftaran?: Map<string, Pendaftaran>;
  __kawalOtp?: Map<string, CatatanOtp>;
};
const pendaftaran = (toko.__kawalPendaftaran ??= new Map());
const otp = (toko.__kawalOtp ??= new Map());

const MENIT = 60_000;
const lolos = (email: string) => email.includes("+lolos");
const isoDari = (ms: number) => new Date(ms).toISOString();

function ambilPendaftaran(id: string) {
  const p = pendaftaran.get(id);
  if (!p || p.kedaluwarsa < Date.now()) {
    pendaftaran.delete(id);
    return null;
  }
  return p;
}

const tidakAda = () => galat(404, "TIDAK_DITEMUKAN", "Pendaftaran tidak ditemukan atau sudah kedaluwarsa.");

function jarak(a: number[], b: number[]) {
  return Math.sqrt(a.reduce((s, x, i) => s + (x - (b[i] ?? 0)) ** 2, 0));
}

function catatanOtp(email: string) {
  const c = otp.get(email) ?? { salah: 0, terakhirKirim: 0 };
  otp.set(email, c);
  return c;
}

export const ruteAkun: Rute[] = [
  [
    "GET",
    "/api/v1/auth/me",
    (ctx) =>
      butuhMasuk(ctx) ??
      json({
        ...profil[ctx.peran!],
        notifikasi_belum_dibaca: ctx.peran === "warga" ? notifikasi.filter((n) => !n.dibaca).length : 0,
      }),
  ],
  ["POST", "/api/v1/auth/logout", () => denganCookie(new Response(null, { status: 204 }), hapusSesi)],

  [
    "POST",
    "/api/v1/auth/register",
    async ({ body }) => {
      const b = await body();
      const nik = String(b.nik ?? "");
      const email = String(b.email ?? "");
      const isian: { isian: string; aturan: string; pesan: string }[] = [];
      if (!b.nama) isian.push({ isian: "nama", aturan: "wajib", pesan: "Nama wajib diisi." });
      if (!b.tanggal_lahir)
        isian.push({ isian: "tanggal_lahir", aturan: "wajib", pesan: "Tanggal lahir wajib diisi." });
      if (b.persetujuan !== true)
        isian.push({ isian: "persetujuan", aturan: "wajib", pesan: "Persetujuan wajib dicentang." });
      if (isian.length) return galat(422, "VALIDASI_GAGAL", "Isian tidak sah.", { isian });

      if (email.includes("batas"))
        return galat(429, "BATAS_LAJU", "Terlalu banyak percobaan pendaftaran. Coba lagi dalam satu jam.");
      if (!/^\d{16}$/.test(nik) || Number(nik.slice(0, 2)) < 11)
        return galat(422, "NIK_FORMAT_SALAH", "NIK harus 16 digit dengan kode wilayah yang dikenal.");
      if (nik.startsWith("1111"))
        return galat(422, "NIK_TIDAK_COCOK", "NIK tidak cocok dengan tanggal lahir atau jenis kelamin.");
      if (nik.startsWith("9999")) return galat(409, "NIK_TERDAFTAR", "NIK ini sudah terdaftar di Kawal.");
      if (email.includes("terpakai"))
        return galat(409, "EMAIL_TERPAKAI", "Email ini sudah dipakai akun lain.");

      const id = crypto.randomUUID();
      const kedaluwarsa = Date.now() + 30 * MENIT;
      pendaftaran.set(id, { nik, nama: String(b.nama), email, tahap: "data", gagalWajah: 0, kedaluwarsa });
      return json({ id_pendaftaran: id, kedaluwarsa_pada: isoDari(kedaluwarsa) }, 201);
    },
  ],

  [
    "POST",
    "/api/v1/auth/register/:id/id-card",
    async ({ params, body }) => {
      const p = ambilPendaftaran(params.id);
      if (!p || p.tahap === "otp") return tidakAda();
      const b = await body();
      const deskriptor = b.deskriptor_wajah as number[] | undefined;
      if (!Array.isArray(deskriptor) || deskriptor.length !== 128)
        return galat(422, "VALIDASI_GAGAL", "Deskriptor wajah harus 128 angka.", {
          isian: [
            { isian: "deskriptor_wajah", aturan: "panjang_128", pesan: "Wajah pada KTP-el tidak terbaca." },
          ],
        });
      if (!lolos(p.email) && String(b.nik) !== p.nik)
        return galat(422, "OCR_TIDAK_COCOK", "NIK pada foto KTP-el tidak cocok dengan NIK yang Anda isi.");
      p.ktp = deskriptor;
      p.tahap = "ktp";
      return json({ tahap: "ktp" });
    },
  ],

  [
    "POST",
    "/api/v1/auth/register/:id/selfie",
    async ({ params, body }) => {
      const p = ambilPendaftaran(params.id);
      if (!p || p.tahap === "data") return tidakAda();
      if (p.kunciSampai && p.kunciSampai > Date.now())
        return galat(429, "VERIFIKASI_TERKUNCI", "Verifikasi wajah terkunci.", {
          coba_lagi_pada: isoDari(p.kunciSampai),
        });
      const b = await body();
      const deskriptor = (b.deskriptor_wajah as number[] | undefined) ?? [];
      const cocok =
        b.liveness_lolos === true && (lolos(p.email) || (p.ktp ? jarak(p.ktp, deskriptor) <= 0.6 : false));
      if (!cocok) {
        p.gagalWajah += 1;
        if (p.gagalWajah >= 3) {
          p.kunciSampai = Date.now() + 15 * MENIT;
          p.gagalWajah = 0;
          return galat(429, "VERIFIKASI_TERKUNCI", "Verifikasi wajah gagal 3 kali.", {
            coba_lagi_pada: isoDari(p.kunciSampai),
          });
        }
        return galat(422, "WAJAH_TIDAK_COCOK", "Wajah tidak cocok dengan foto KTP-el.", {
          sisa_percobaan: 3 - p.gagalWajah,
        });
      }
      p.tahap = "otp";
      catatanOtp(p.email).terakhirKirim = Date.now();
      return json({ tahap: "otp" }, 202);
    },
  ],

  [
    "POST",
    "/api/v1/auth/otp/send",
    async ({ body }) => {
      const b = await body();
      const email = String(b.email ?? "");
      if (b.tujuan === "daftar") {
        if (!b.id_pendaftaran)
          return galat(422, "VALIDASI_GAGAL", "id_pendaftaran wajib untuk tujuan daftar.");
        const p = ambilPendaftaran(String(b.id_pendaftaran));
        if (!p || p.tahap !== "otp" || p.email !== email) return tidakAda();
        const c = catatanOtp(email);
        if (c.kunciSampai && c.kunciSampai > Date.now())
          return galat(429, "OTP_TERKUNCI", "Kode salah 3 kali.", { coba_lagi_pada: isoDari(c.kunciSampai) });
        if (Date.now() - c.terakhirKirim < MENIT)
          return galat(429, "OTP_TERLALU_CEPAT", "Tunggu 60 detik sebelum meminta kode baru.");
        c.terakhirKirim = Date.now();
      }
      return json({ pesan: "Jika email terdaftar, kode sudah dikirim." }, 202);
    },
  ],

  [
    "POST",
    "/api/v1/auth/otp/verify",
    async ({ body }) => {
      const b = await body();
      const email = String(b.email ?? "");
      if (!/^\d{6}$/.test(String(b.kode ?? "")))
        return galat(422, "VALIDASI_GAGAL", "Kode harus 6 digit.", {
          isian: [{ isian: "kode", aturan: "enam_digit", pesan: "Kode harus 6 digit." }],
        });
      const daftar = b.tujuan === "daftar";
      const p = daftar ? ambilPendaftaran(String(b.id_pendaftaran ?? "")) : null;
      if (daftar && (!p || p.tahap !== "otp" || p.email !== email)) return tidakAda();

      const c = catatanOtp(email);
      if (c.kunciSampai && c.kunciSampai > Date.now())
        return galat(429, "OTP_TERKUNCI", "Kode salah 3 kali.", { coba_lagi_pada: isoDari(c.kunciSampai) });
      if (b.kode === "000000") return galat(401, "OTP_KEDALUWARSA", "Kode OTP sudah kedaluwarsa.");
      if (b.kode !== "123456") {
        c.salah += 1;
        if (c.salah >= 3) {
          c.kunciSampai = Date.now() + 15 * MENIT;
          c.salah = 0;
          return galat(429, "OTP_TERKUNCI", "Kode salah 3 kali.", { coba_lagi_pada: isoDari(c.kunciSampai) });
        }
        return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 3 - c.salah });
      }
      otp.delete(email);
      if (daftar && p) {
        pendaftaran.delete(String(b.id_pendaftaran));
        return denganCookie(json({ ...profil.warga, nama: p.nama, email: p.email }, 201), setSesi("warga"));
      }
      return denganCookie(json(profil.warga), setSesi("warga"));
    },
  ],

  /*
   * Staf (Admin/Petugas). Email berisi "terkunci" -> 423 AKUN_TERKUNCI, "nonaktif" -> 403 AKSES_DITOLAK,
   * sandi "salah" -> 401 KREDENSIAL_SALAH. Token atur ulang/aktivasi "salah" -> 400 TOKEN_TIDAK_SAH.
   */
  [
    "POST",
    "/api/v1/staff/login",
    async ({ body }) => {
      const b = await body();
      const email = String(b.email ?? "");
      if (!email || !b.sandi || b.sandi === "salah")
        return galat(401, "KREDENSIAL_SALAH", "Email atau sandi salah.");
      if (email.includes("terkunci"))
        return galat(423, "AKUN_TERKUNCI", "Akun terkunci 30 menit.", {
          sampai: isoDari(Date.now() + 30 * MENIT),
        });
      if (email.includes("nonaktif")) return galat(403, "AKSES_DITOLAK", "Akun tidak aktif.");
      const c = catatanOtp(email);
      if (Date.now() - c.terakhirKirim < MENIT)
        return galat(429, "OTP_TERLALU_CEPAT", "Tunggu 60 detik sebelum meminta kode baru.");
      c.terakhirKirim = Date.now();
      return json({ pesan: "Kode verifikasi sudah dikirim ke email Anda." }, 202);
    },
  ],
  [
    "POST",
    "/api/v1/staff/otp",
    async ({ body }) => {
      const b = await body();
      const email = String(b.email ?? "");
      const c = catatanOtp(email);
      if (c.kunciSampai && c.kunciSampai > Date.now())
        return galat(429, "OTP_TERKUNCI", "Kode salah 3 kali.", { coba_lagi_pada: isoDari(c.kunciSampai) });
      if (b.kode === "000000") return galat(401, "OTP_KEDALUWARSA", "Kode OTP sudah kedaluwarsa.");
      if (b.kode !== "123456") {
        c.salah += 1;
        if (c.salah >= 3) {
          c.kunciSampai = Date.now() + 15 * MENIT;
          c.salah = 0;
          return galat(429, "OTP_TERKUNCI", "Kode salah 3 kali.", { coba_lagi_pada: isoDari(c.kunciSampai) });
        }
        return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 3 - c.salah });
      }
      otp.delete(email);
      const peran: Peran = email.includes("petugas") ? "petugas" : "admin";
      return denganCookie(json(profil[peran]), setSesi(peran));
    },
  ],
  [
    "POST",
    "/api/v1/staff/forgot-password",
    () => json({ pesan: "Bila email milik staf aktif, tautan atur ulang sudah dikirim." }, 202),
  ],
  ...(["/api/v1/staff/reset-password", "/api/v1/staff/activate"] as const).map((path): Rute => [
    "POST",
    path,
    async ({ body }) => {
      const b = await body();
      if (!b.token || b.token === "salah")
        return galat(400, "TOKEN_TIDAK_SAH", "Token tidak dikenal, sudah dipakai, atau kedaluwarsa.");
      const sandi = String(b.sandi ?? "");
      if (sandi.length < 12 || !/[A-Za-z]/.test(sandi) || !/\d/.test(sandi))
        return galat(422, "VALIDASI_GAGAL", "Sandi tidak sah.", {
          isian: [{ isian: "sandi", aturan: "kuat", pesan: "Minimal 12 karakter berisi huruf dan angka." }],
        });
      return new Response(null, { status: 204 });
    },
  ]),
];
