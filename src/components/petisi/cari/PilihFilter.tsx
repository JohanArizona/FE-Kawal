"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Chip filter dengan menu pilihan (Filter Chip di Figma SCR-G02). Pilihan berupa tautan,
 * jadi filter tersimpan di URL. Chip aktif bergaris navy dan menampilkan "Label: Nilai".
 * href tiap opsi dihitung di server (fungsi tidak bisa dikirim ke komponen klien).
 */
export function PilihFilter({
  label,
  nilai,
  opsi,
  hrefSemua,
  semua = "Semua",
  rataKanan,
  awalan,
}: {
  label: string;
  nilai?: string;
  opsi: { value: string; label: string; href: string }[];
  /** Tautan untuk menghapus filter. */
  hrefSemua?: string;
  /** Teks pilihan untuk menghapus filter. Isi null bila filter wajib bernilai (misalnya urutan). */
  semua?: string | null;
  rataKanan?: boolean;
  /** Teks chip saat bernilai, baku "Label: Nilai". */
  awalan?: string;
}) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const terpilih = opsi.find((o) => o.value === nilai);

  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setBuka(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  const item =
    "flex items-center justify-between gap-3 rounded-sm px-3 py-2.5 text-body-s font-medium hover:bg-subtle";

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={buka}
        aria-controls={id}
        onClick={() => setBuka((b) => !b)}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border bg-white pr-3 pl-4 text-label-s whitespace-nowrap text-fg transition-colors",
          terpilih && semua !== null ? "border-inverse" : "border-line-strong hover:border-fg-tertiary",
        )}
      >
        {terpilih ? `${awalan ?? label}: ${terpilih.label}` : label}
        <ChevronDown
          className={cn("size-4 stroke-[1.75] transition-transform", buka && "rotate-180")}
          aria-hidden
        />
      </button>
      {buka && (
        <div
          id={id}
          className={cn(
            "absolute top-12 z-30 max-h-80 w-64 overflow-y-auto rounded-md border border-line bg-white p-2 shadow-float",
            rataKanan ? "right-0" : "left-0",
          )}
        >
          <ul className="flex flex-col">
            {semua !== null && hrefSemua && (
              <li>
                <Link href={hrefSemua} scroll={false} onClick={() => setBuka(false)} className={item}>
                  {semua}
                  {!terpilih && <Check className="size-4 text-brand" aria-hidden />}
                </Link>
              </li>
            )}
            {opsi.map((o) => (
              <li key={o.value}>
                <Link
                  href={o.href}
                  scroll={false}
                  aria-current={o.value === nilai ? "true" : undefined}
                  onClick={() => setBuka(false)}
                  className={item}
                >
                  {o.label}
                  {o.value === nilai && <Check className="size-4 text-brand" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
