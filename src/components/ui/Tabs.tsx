import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Tab bergaris bawah (contoh di SCR-W10 Petisi Saya). Berbasis tautan, jadi tab aktif tersimpan di URL.
 * Tab aktif: teks navy, garis bawah merah 2px, jumlah dalam pil navy. Tab lain: teks abu, jumlah polos.
 *
 *   <Tabs tab={[{ value: "semua", label: "Semua", jumlah: 4 }, { value: "draf", label: "Draf", jumlah: 1 }]}
 *         aktif={tab} href={(v) => `/saya/petisi?tab=${v}`} />
 */
export function Tabs({
  tab,
  aktif,
  href,
  label = "Tab",
  className,
}: {
  tab: { value: string; label: string; jumlah?: number }[];
  aktif: string;
  href: (value: string) => string;
  /** Nama daftar tab untuk pembaca layar. */
  label?: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "-mx-6 [scrollbar-width:none] overflow-x-auto px-6 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <ul className="flex min-w-max gap-7 border-b border-line">
        {tab.map((t) => {
          const ini = t.value === aktif;
          return (
            <li key={t.value}>
              <Link
                href={href(t.value)}
                aria-current={ini ? "page" : undefined}
                scroll={false}
                className={cn(
                  "-mb-px flex items-center gap-2 border-b-2 pt-1 pb-3 text-label-m whitespace-nowrap transition-colors",
                  ini
                    ? "border-brand text-fg"
                    : "border-transparent font-medium text-fg-secondary hover:text-fg",
                )}
              >
                {t.label}
                {t.jumlah !== undefined && (
                  <span
                    className={cn(
                      "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-label-s",
                      ini ? "bg-inverse text-white" : "text-fg-secondary",
                    )}
                  >
                    {t.jumlah.toLocaleString("id-ID")}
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
