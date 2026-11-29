import type { ReactNode } from "react";
import { Logo } from "./Logo";

/**
 * Kartu putih halaman auth staf (SCR-P01 sampai P03): logo + lencana peran, judul H2,
 * deskripsi, lalu isi form. Lebar 400px, radius 16, padding 32.
 */
export function KartuStaf({
  judul,
  deskripsi,
  lencana = "Instansi",
  children,
}: {
  judul: string;
  deskripsi?: ReactNode;
  lencana?: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-[400px] rounded-lg bg-white p-6 shadow-float sm:p-8">
      <div className="flex items-center gap-3">
        <Logo href={null} />
        <span className="inline-flex h-6 items-center rounded-full bg-inverse px-2.5 text-label-s text-white">
          {lencana}
        </span>
      </div>
      <h1 className="mt-6 text-h2">{judul}</h1>
      {deskripsi && <div className="mt-2 text-body-m text-fg-secondary">{deskripsi}</div>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

/**
 * Kartu putih polos untuk form staf buatan FE 2 (FormMasukStaf, FormOtpStaf, FormLupaSandi)
 * yang sudah merender logo, lencana, dan judulnya sendiri.
 */
export function KartuPolos({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-white p-6 shadow-float sm:p-8">
      {children}
    </div>
  );
}
