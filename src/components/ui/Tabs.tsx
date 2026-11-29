import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Tab berbasis URL (tab aktif tersimpan di query string, jadi bisa dibagikan dan bekerja tanpa JavaScript).
 * Garis bawah merah untuk tab aktif, angka jumlah dalam lencana navy.
 * Dibuat FE 2 untuk SCR-W10 sesuai kontrak props di docs/PEMBAGIAN.md bagian 6 (pemilik akhir: FE 1).
 *
 *   <Tabs tab={[{ value: "semua", label: "Semua", jumlah: 4 }]} aktif="semua" href={(v) => `/saya/petisi?tab=${v}`} />
 */
export function Tabs({
  tab,
  aktif,
  href,
  label = "Saring daftar",
  className,
}: {
  tab: { value: string; label: string; jumlah?: number }[];
  aktif: string;
  href: (value: string) => string;
  label?: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("overflow-x-auto border-b border-line", className)}>
      <ul className="flex min-w-max gap-7 max-sm:gap-5">
        {tab.map((t) => {
          const kini = t.value === aktif;
          return (
            <li key={t.value}>
              <Link
                href={href(t.value)}
                aria-current={kini ? "page" : undefined}
                scroll={false}
                className={cn(
                  "-mb-px flex items-center gap-2 border-b-2 pt-1 pb-3 text-label-s transition-colors",
                  kini ? "border-brand text-fg" : "border-transparent text-fg-secondary hover:text-fg",
                )}
              >
                {t.label}
                {t.jumlah !== undefined && (
                  <span
                    className={cn(
                      "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-label-s",
                      kini ? "bg-inverse text-white" : "text-fg-secondary",
                    )}
                  >
                    {t.jumlah}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
