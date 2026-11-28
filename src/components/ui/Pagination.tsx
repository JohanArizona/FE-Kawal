import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Paginasi halaman publik (komponen "Pagination"). Untuk daftar berkursor (pribadi/admin)
 * pakai tombol "Muat lebih banyak", bukan komponen ini.
 *
 *   <Pagination halaman={2} total={140} ukuran={12} href={(h) => `/petisi?page=${h}`} />
 */
export function Pagination({
  halaman,
  total,
  ukuran,
  href,
}: {
  halaman: number;
  total: number;
  ukuran: number;
  href: (halaman: number) => string;
}) {
  const jumlah = Math.max(1, Math.ceil(total / ukuran));
  if (jumlah <= 1) return null;

  const nomor: (number | "…")[] = [];
  for (let h = 1; h <= jumlah; h++) {
    if (h === 1 || h === jumlah || Math.abs(h - halaman) <= 1) nomor.push(h);
    else if (nomor[nomor.length - 1] !== "…") nomor.push("…");
  }

  const panah =
    "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-label-s [&_svg]:size-4 [&_svg]:stroke-[1.75]";

  return (
    <nav aria-label="Paginasi" className="flex flex-wrap items-center justify-center gap-1.5">
      {halaman > 1 ? (
        <Link href={href(halaman - 1)} className={cn(panah, "text-fg hover:bg-subtle")}>
          <ChevronLeft aria-hidden /> Sebelumnya
        </Link>
      ) : (
        <span className={cn(panah, "text-fg-secondary")} aria-disabled>
          <ChevronLeft aria-hidden className="text-fg-tertiary" /> Sebelumnya
        </span>
      )}
      {nomor.map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="inline-flex size-10 items-center justify-center text-label-s">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === halaman ? "page" : undefined}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-full text-label-s",
              n === halaman ? "bg-inverse text-white" : "text-fg hover:bg-subtle",
            )}
          >
            {n}
          </Link>
        ),
      )}
      {halaman < jumlah ? (
        <Link href={href(halaman + 1)} className={cn(panah, "text-fg hover:bg-subtle")}>
          Berikutnya <ChevronRight aria-hidden />
        </Link>
      ) : (
        <span className={cn(panah, "text-fg-secondary")} aria-disabled>
          Berikutnya <ChevronRight aria-hidden className="text-fg-tertiary" />
        </span>
      )}
    </nav>
  );
}
