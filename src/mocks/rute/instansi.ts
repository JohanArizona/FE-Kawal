import { galat, type Rute } from "../util";

/**
 * Mock panel Petugas (/agency/*) dan aktivasi petugas. Pemilik: FE 1.
 * Tambahkan baris baru di array ini. Data dummy taruh di ../data.ts (atau file data sendiri) dengan tipe dari skema.
 */
export const ruteInstansi: Rute[] = [
  // SCR-P01. Token "kedaluwarsa" atau "dipakai" -> TOKEN_TIDAK_SAH, token lain diterima.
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
];
