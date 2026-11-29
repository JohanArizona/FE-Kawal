import { redirect } from "next/navigation";
import { getProfil } from "@/lib/auth";

/**
 * Daftar dan Masuk warga. Pengguna yang sudah masuk langsung diarahkan ke Beranda.
 * Kerangka tampilan (panel merah + form) ada di layout daftar/ dan masuk/ karena teks panelnya berbeda.
 */
export default async function AkunLayout({ children }: { children: React.ReactNode }) {
  if (await getProfil()) redirect("/");
  return children;
}
