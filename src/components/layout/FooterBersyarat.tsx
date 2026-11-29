"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Sembunyikan Footer di Beranda Warga (frame SCR-W00 tidak punya Footer; tautan kecil
 * ada di kolom kanan dan linimasa bergulir tanpa akhir).
 */
export function FooterBersyarat({ warga, children }: { warga: boolean; children: ReactNode }) {
  const path = usePathname();
  if (warga && path === "/") return null;
  return children;
}
