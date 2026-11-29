"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { PetitionCard } from "@/components/petisi/PetitionCard";

type Ringkasan = components["schemas"]["RingkasanPetisiDto"];

/** Karosel satu baris "Petisi lain yang mungkin Anda dukung": geser horizontal dengan tombol panah. */
export function Karosel({ petisi }: { petisi: Ringkasan[] }) {
  const rel = useRef<HTMLUListElement>(null);
  const geser = (arah: 1 | -1) => {
    const el = rel.current;
    if (!el) return;
    const kartu = el.querySelector("li");
    el.scrollBy({ left: arah * ((kartu?.clientWidth ?? 384) + 24), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="judul-rekomendasi" className="overflow-hidden bg-subtle">
      <div className="kontainer py-16 lg:py-24">
        <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <h2 id="judul-rekomendasi" className="text-h2 lg:text-h1">
              Petisi lain yang mungkin Anda dukung
            </h2>
            <p className="text-body-m text-fg-secondary lg:text-body-l">
              Berdasarkan kategori dan instansi yang mirip.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/petisi"
              className="inline-flex items-center gap-2 text-label-m text-fg hover:underline"
            >
              Jelajah semua petisi <ArrowRight className="size-[18px] stroke-[1.75]" aria-hidden />
            </Link>
            <div className="hidden gap-4 lg:flex">
              <button
                type="button"
                onClick={() => geser(-1)}
                aria-label="Geser ke kiri"
                className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-white text-fg hover:bg-subtle"
              >
                <ChevronLeft className="size-[18px] stroke-[1.75]" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => geser(1)}
                aria-label="Geser ke kanan"
                className="inline-flex size-11 items-center justify-center rounded-full bg-inverse text-white hover:bg-navy-700"
              >
                <ChevronRight className="size-[18px] stroke-[1.75]" aria-hidden />
              </button>
            </div>
          </div>
        </div>
        <ul
          ref={rel}
          className="-mx-6 flex snap-x snap-mandatory scroll-px-6 [scrollbar-width:none] gap-4 overflow-x-auto px-6 pb-2 lg:mr-[calc(-50vw+50%)] lg:gap-6"
        >
          {petisi.map((p) => (
            <li key={p.nomor} className="flex w-[300px] shrink-0 snap-start sm:w-[384px]">
              <PetitionCard petisi={p} className="w-full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
