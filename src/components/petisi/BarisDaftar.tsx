import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui";

/**
 * Baris daftar petisi bergambar (SCR-G05 Petisi Ditanggapi, SCR-G06 Petisi Ditolak).
 * Desktop: gambar 164x115 di kiri. Seluler: gambar lebar di atas. Seluruh baris bisa diklik
 * menuju `href`; tautan tambahan di `tautan` tetap bisa diklik sendiri.
 */
export function BarisDaftar({
  href,
  gambar,
  label,
  judul,
  children,
  tautan,
}: {
  href: string;
  gambar?: string | null;
  /** Baris atas: tag status/sikap dan tanggal. */
  label: ReactNode;
  judul: string;
  children?: ReactNode;
  tautan?: { href: string; label: string }[];
}) {
  return (
    <article className="group relative flex flex-col gap-4 border-b border-line py-6 sm:flex-row sm:gap-6 sm:py-7">
      {gambar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={gambar}
          alt=""
          loading="lazy"
          className="aspect-[16/9] w-full shrink-0 rounded-md bg-muted object-cover sm:aspect-auto sm:h-[115px] sm:w-[164px]"
        />
      ) : (
        <div
          aria-hidden
          className="hidden h-[115px] w-[164px] shrink-0 items-center justify-center rounded-md bg-muted text-fg-tertiary sm:flex"
        >
          <ImageIcon className="size-6 stroke-[1.5]" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2.5">{label}</div>
        <h2 className="text-h3 max-sm:text-h4">
          <Link href={href} className="group-hover:underline after:absolute after:inset-0">
            {judul}
          </Link>
        </h2>
        {children}
        {tautan && tautan.length > 0 && (
          <ul className="mt-1 flex flex-col gap-1.5">
            {tautan.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="relative z-10 inline-flex items-center gap-1.5 text-label-s text-brand hover:underline"
                >
                  {t.label} <ArrowRight className="size-3.5 stroke-[1.75]" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

/** Kerangka beberapa baris daftar saat memuat. */
export function KerangkaBaris({ jumlah = 4 }: { jumlah?: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat daftar">
      {Array.from({ length: jumlah }, (_, n) => (
        <div key={n} className="flex flex-col gap-4 border-b border-line py-6 sm:flex-row sm:gap-6 sm:py-7">
          <Skeleton className="aspect-[16/9] w-full sm:aspect-auto sm:h-[115px] sm:w-[164px]" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-[26px] w-40 rounded-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
