"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { IconButton } from "@/components/ui";

/** Tombol kembali di bilah atas seluler. Bila tidak ada riwayat (tautan dibuka langsung), ke Beranda. */
export function TombolKembali() {
  const router = useRouter();
  return (
    <IconButton
      label="Kembali"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="[&_svg]:size-[22px]"
    >
      <ChevronLeft />
    </IconButton>
  );
}
