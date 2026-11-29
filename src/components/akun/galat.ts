"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ui";
import { ApiError } from "@/lib/api/errors";

/**
 * Pesan untuk galat yang tidak ditangani khusus oleh layar:
 * "Terjadi kesalahan. Coba lagi. Kode {id_permintaan}." (kriteria selesai di brief).
 * Galat jaringan (fetch gagal) juga berakhir di sini.
 */
export function pesanGalatUmum(e: unknown) {
  if (e instanceof ApiError && e.kode === "BATAS_LAJU") return e.message;
  const kode = e instanceof ApiError ? e.idPermintaan : null;
  return kode ? `Terjadi kesalahan. Coba lagi. Kode ${kode}.` : "Terjadi kesalahan. Coba lagi.";
}

/** Toast galat umum. `const galatUmum = useGalatUmum(); galatUmum(e);` */
export function useGalatUmum() {
  const toast = useToast();
  return useCallback((e: unknown) => toast(pesanGalatUmum(e), "error"), [toast]);
}

/** Ambil angka dari detail galat, misalnya detail.sisa_percobaan. */
export function angkaDetail(e: ApiError, kunci: string): number | null {
  const v = e.detail?.[kunci];
  return typeof v === "number" ? v : null;
}

/** "2026-11-29T07:30:00Z" -> "14.30" (WIB). Dipakai untuk coba_lagi_pada. */
export function formatJam(iso: unknown) {
  if (typeof iso !== "string") return null;
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}
