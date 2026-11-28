"use client";

import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./schema";

/**
 * Klien API untuk komponen klien (peramban).
 * - Selalu memakai path relatif /api/v1/... (same-origin), diteruskan rewrites ke backend.
 * - Cookie sesi terkirim otomatis.
 * - Header X-CSRF-Token ditambahkan otomatis untuk POST, PUT, PATCH, DELETE.
 *
 * Contoh:
 *   const res = await api.GET("/api/v1/petitions", { params: { query: { q: "usia" } } });
 *   const data = unwrap(res);
 */
export function bacaCsrf() {
  if (typeof document === "undefined") return "";
  return (
    document.cookie
      .split("; ")
      .find((c) => c.startsWith("kawal_csrf="))
      ?.split("=")[1] ?? ""
  );
}

const csrf: Middleware = {
  onRequest({ request }) {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      request.headers.set("X-CSRF-Token", bacaCsrf());
    }
    return request;
  },
};

/** 401 BELUM_MASUK di mana pun berarti sesi habis. Arahkan ke halaman Masuk yang sesuai. */
const sesiHabis: Middleware = {
  async onResponse({ response, request }) {
    if (response.status !== 401) return response;
    const url = new URL(request.url);
    const path = url.pathname;
    const bukanAuth = !path.includes("/auth/") && !path.includes("/staff/");
    if (bukanAuth && typeof window !== "undefined") {
      const di = window.location.pathname;
      const masuk = di.startsWith("/admin")
        ? "/admin/masuk"
        : di.startsWith("/instansi")
          ? "/instansi/masuk"
          : "/masuk";
      // Sengaja muat ulang penuh supaya semua state klien bersih setelah sesi habis.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `${masuk}?lanjut=${encodeURIComponent(di)}`;
    }
    return response;
  },
};

export const api = createClient<paths>({ baseUrl: "", credentials: "same-origin" });
api.use(csrf, sesiHabis);

/**
 * Header Idempotency-Key. Wajib pada dukungan, dukungan awal, setujui/tolak pemeriksaan,
 * dan terbitkan tanggapan. Buat SATU kunci per aksi, lalu pakai ulang kunci yang sama
 * bila permintaan diulang karena koneksi putus.
 */
export function kunciIdempotensi() {
  return { "Idempotency-Key": crypto.randomUUID() };
}
