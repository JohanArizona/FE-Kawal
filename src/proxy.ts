import { NextResponse, type NextRequest } from "next/server";

/**
 * Pemeriksaan cepat sebelum halaman dirender: area terlindung butuh cookie sesi.
 * Ini hanya pemeriksaan optimistis (ada cookie atau tidak). Peran diperiksa ulang di layout
 * lewat wajibPeran(), dan backend tetap menolak dengan 401/403 bila tidak berhak.
 */

const PUBLIK_STAF = [
  "/admin/masuk",
  "/admin/otp",
  "/admin/lupa-sandi",
  "/admin/atur-sandi",
  "/instansi/masuk",
  "/instansi/otp",
  "/instansi/lupa-sandi",
  "/instansi/atur-sandi",
  "/instansi/aktivasi",
];

function halamanMasuk(path: string) {
  if (path.startsWith("/admin")) return "/admin/masuk";
  if (path.startsWith("/instansi")) return "/instansi/masuk";
  return "/masuk";
}

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (PUBLIK_STAF.some((p) => path === p || path.startsWith(`${p}/`))) return NextResponse.next();

  if (!req.cookies.has("kawal_sesi")) {
    const url = req.nextUrl.clone();
    url.pathname = halamanMasuk(path);
    url.search = `?lanjut=${encodeURIComponent(path + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/buat",
    "/saya/:path*",
    "/d/:path*",
    "/petisi/:nomor/terima-kasih",
    "/admin/:path*",
    "/instansi/:path*",
  ],
};
