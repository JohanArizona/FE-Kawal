import { profil } from "../data";
import { butuhMasuk, denganCookie, galat, hapusSesi, json, setSesi, type Peran, type Rute } from "../util";

/**
 * Mock autentikasi warga dan staf. Pemilik: FE 2.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 */
export const ruteAkun: Rute[] = [
  ["GET", "/api/v1/auth/me", (ctx) => butuhMasuk(ctx) ?? json(profil[ctx.peran!])],
  ["POST", "/api/v1/auth/logout", () => denganCookie(new Response(null, { status: 204 }), hapusSesi)],
  ["POST", "/api/v1/auth/otp/send", () => json({ pesan: "Jika email terdaftar, kode sudah dikirim." }, 202)],
  [
    "POST",
    "/api/v1/auth/otp/verify",
    async ({ body }) => {
      const b = await body();
      if (b.kode !== "123456") return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 2 });
      return denganCookie(json(profil.warga), setSesi("warga"));
    },
  ],
  [
    "POST",
    "/api/v1/staff/login",
    async ({ body }) => {
      const b = await body();
      if (!b.email || !b.sandi) return galat(401, "KREDENSIAL_SALAH", "Email atau sandi salah.");
      return json({ pesan: "Kode verifikasi sudah dikirim ke email Anda." }, 202);
    },
  ],
  [
    "POST",
    "/api/v1/staff/otp",
    async ({ body }) => {
      const b = await body();
      if (b.kode !== "123456") return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 2 });
      const peran: Peran = String(b.email).includes("petugas") ? "petugas" : "admin";
      return denganCookie(json(profil[peran]), setSesi(peran));
    },
  ],
];
