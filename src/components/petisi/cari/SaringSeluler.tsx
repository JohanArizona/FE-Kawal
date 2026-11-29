"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { ubahQuery } from "@/lib/url";
import { ModalSaring, type GrupSaring } from "@/components/petisi/ModalSaring";

/**
 * Baris chip filter versi seluler (frame Mobile SCR-G02/G05). Setiap chip membuka MOD-09
 * sebagai bottom sheet. Nilai yang diterapkan ditulis ke URL dan halaman kembali ke halaman 1.
 */
export function SaringSeluler({
  dasar,
  grup,
  nilai,
  pertahankan,
  className,
}: {
  dasar: string;
  grup: GrupSaring[];
  nilai: Record<string, string>;
  /** Query lain yang tetap dibawa, misalnya { q }. */
  pertahankan?: Record<string, string | undefined>;
  className?: string;
}) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);

  return (
    <>
      <div className={cn("-mx-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-6 pb-1", className)}>
        {grup.map((g) => {
          const v = nilai[g.kunci] ?? "";
          const label = g.opsi.find((o) => o.value === v)?.label;
          const aktif = !!v && g.semua !== undefined;
          return (
            <button
              key={g.kunci}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setBuka(true)}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border bg-white pr-3 pl-4 text-label-s whitespace-nowrap text-fg",
                aktif ? "border-inverse" : "border-line-strong",
              )}
            >
              {label && v ? `${g.nama}: ${label}` : g.nama}
              <ChevronDown className="size-4 stroke-[1.75]" aria-hidden />
            </button>
          );
        })}
      </div>
      <ModalSaring
        open={buka}
        onClose={() => setBuka(false)}
        grup={grup}
        nilai={nilai}
        onTerapkan={(n) => {
          const ubah = Object.fromEntries(
            grup.map((g) => [
              g.kunci,
              g.semua === undefined && n[g.kunci] === g.opsi[0]?.value ? null : n[g.kunci] || null,
            ]),
          );
          router.push(ubahQuery(dasar, pertahankan ?? {}, ubah), { scroll: false });
        }}
      />
    </>
  );
}
