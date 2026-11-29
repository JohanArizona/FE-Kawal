import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";

/** Kepala halaman panel Admin: judul H1, keterangan, dan aksi di kanan. */
export function KepalaHalaman({
  judul,
  deskripsi,
  aksi,
  kembali,
  atas,
}: {
  judul: string;
  /** Baris di antara tautan kembali dan judul, misalnya label status (frame A05). */
  atas?: ReactNode;
  deskripsi?: ReactNode;
  aksi?: ReactNode;
  kembali?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        {kembali && (
          <Link
            href={kembali.href}
            className="mb-2 inline-flex w-fit items-center gap-1.5 text-label-s text-fg hover:underline"
          >
            <ChevronLeft className="size-4 stroke-[1.75]" aria-hidden />
            {kembali.label}
          </Link>
        )}
        {atas}
        <h1 className="text-h1 max-sm:text-m-h1">{judul}</h1>
        {deskripsi && <p className="text-body-m text-fg-secondary">{deskripsi}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-3">{aksi}</div>}
    </div>
  );
}

/** Kotak putih radius 16 padding 24 untuk isi panel Admin. */
export function Panel({
  judul,
  tautan,
  className,
  children,
}: {
  judul?: string;
  tautan?: { href: string; label: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-lg bg-white p-6 max-sm:p-5", className)}>
      {(judul || tautan) && (
        <div className="flex items-start justify-between gap-3">
          {judul && <h2 className="text-h3">{judul}</h2>}
          {tautan && (
            <Link href={tautan.href} className="shrink-0 text-label-s text-brand hover:underline">
              {tautan.label}
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

/** Wadah isi halaman Admin: lebar 1200, jarak atas 40 dan bawah 64. */
export function IsiAdmin({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("kontainer flex flex-col gap-7 pt-10 pb-16 max-sm:gap-5 max-sm:pt-6", className)}>
      {children}
    </div>
  );
}

const Balok = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn("block animate-pulse rounded-md bg-muted", className)} />
);

/** Kerangka memuat halaman Admin (dipakai loading.tsx). */
export function KerangkaAdmin() {
  return (
    <IsiAdmin>
      <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-7">
        <div className="flex flex-col gap-3">
          <Balok className="h-12 w-60" />
          <Balok className="h-5 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-4 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {Array.from({ length: 4 }, (_, i) => (
            <Balok key={i} className="h-44 rounded-lg" />
          ))}
        </div>
        <Balok className="h-80 rounded-lg" />
      </div>
    </IsiAdmin>
  );
}
