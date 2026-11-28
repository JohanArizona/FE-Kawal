import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { apiServer } from "./api/server";
import type { components } from "./api/schema";
import type { Peran } from "./status";

export type Profil = components["schemas"]["ProfilDto"];

/**
 * Profil pengguna yang sedang masuk, atau null bila belum masuk.
 * Dibungkus cache() supaya dalam satu render hanya memanggil /auth/me sekali,
 * walau dipakai di layout dan page sekaligus.
 */
export const getProfil = cache(async (): Promise<Profil | null> => {
  const api = await apiServer();
  const res = await api.GET("/api/v1/auth/me");
  if (!res.response.ok || !res.data) return null;
  return res.data;
});

const HALAMAN_MASUK: Record<Peran, string> = {
  warga: "/masuk",
  admin: "/admin/masuk",
  petugas: "/instansi/masuk",
};

/**
 * Pastikan pengguna sudah masuk dengan peran yang benar.
 * Dipakai di layout area terlindung. Proxy (src/proxy.ts) hanya memeriksa ada tidaknya cookie,
 * pemeriksaan peran yang sebenarnya terjadi di sini.
 */
export async function wajibPeran(peran: Peran): Promise<Profil> {
  const profil = await getProfil();
  if (!profil) redirect(HALAMAN_MASUK[peran]);
  if (profil.peran !== peran) redirect("/");
  return profil;
}
