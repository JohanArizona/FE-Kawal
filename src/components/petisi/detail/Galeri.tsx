"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Galeri Detail Petisi: gambar utama 610x428 radius 16 dan thumbnail 120x80 yang bisa dipilih. */
export function Galeri({ gambar, judul }: { gambar: string[]; judul: string }) {
  const [aktif, setAktif] = useState(0);
  if (gambar.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={gambar[aktif]}
        alt={`Gambar ${aktif + 1} dari ${gambar.length} untuk petisi ${judul}`}
        className="aspect-[610/428] w-full rounded-lg bg-muted object-cover"
      />
      {gambar.length > 1 && (
        <ul className="flex gap-3" aria-label="Pilih gambar">
          {gambar.map((g, i) => (
            <li key={g + i}>
              <button
                type="button"
                onClick={() => setAktif(i)}
                aria-label={`Tampilkan gambar ${i + 1}`}
                aria-pressed={i === aktif}
                className={cn(
                  "block h-[52px] w-[72px] overflow-hidden rounded-md border-2 transition-colors sm:h-20 sm:w-[120px]",
                  i === aktif ? "border-inverse" : "border-transparent opacity-80 hover:opacity-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g} alt="" className="size-full object-cover" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
