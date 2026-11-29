"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui";
import { ModalAjakanMasuk } from "@/components/petisi/ModalAjakanMasuk";

/**
 * Tombol "Buat petisi" (G01, G07): warga langsung ke /buat, Guest membuka MOD-01 Modal Ajakan Masuk (FE 2).
 */
export function TombolBuatPetisi({
  masuk,
  children = "Buat petisi",
  variant = "primary",
  block,
  ikon = true,
}: {
  masuk: boolean;
  children?: ReactNode;
  variant?: "primary" | "outline";
  block?: boolean;
  ikon?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const umum = { size: "l" as const, variant, block, iconRight: ikon ? <ArrowRight /> : undefined };
  if (masuk) {
    return (
      <Button href="/buat" {...umum}>
        {children}
      </Button>
    );
  }
  return (
    <>
      <Button {...umum} onClick={() => setBuka(true)}>
        {children}
      </Button>
      <ModalAjakanMasuk
        open={buka}
        onClose={() => setBuka(false)}
        lanjut="/buat"
        judul="Masuk untuk membuat petisi"
        deskripsi="Petisi hanya bisa dibuat oleh warga terverifikasi. Masuk atau daftar dengan KTP-el, lalu Anda langsung menuju form petisi."
      />
    </>
  );
}
