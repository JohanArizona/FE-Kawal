"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { ModalBagikan } from "./ModalBagikan";

/**
 * Tombol "Bagikan" yang membuka MOD-08 Modal Bagikan Petisi.
 * Dipakai di kiriman linimasa W00 dan Detail Petisi. URL dibentuk dari nomor petisi.
 */
export function TombolBagikan({
  nomor,
  judul,
  className,
  label = "Bagikan",
}: {
  nomor: string;
  judul: string;
  className?: string;
  label?: string;
}) {
  const [buka, setBuka] = useState(false);
  const dasar = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kawal.site";
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={cn(className)} aria-haspopup="dialog">
        <Share2 aria-hidden />
        {label}
      </button>
      {/* Dipasang hanya saat dibuka supaya linimasa panjang tidak memuat banyak <dialog>. */}
      {buka && (
        <ModalBagikan open onClose={() => setBuka(false)} url={`${dasar}/petisi/${nomor}`} judul={judul} />
      )}
    </>
  );
}
