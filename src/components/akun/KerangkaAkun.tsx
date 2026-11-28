import Image from "next/image";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import fotoPanel from "./gambar/panel-akun.jpg";
import { TombolKembali } from "./TombolKembali";

/**
 * Kerangka layar Daftar dan Masuk warga (SCR-W01 s.d. W05).
 * Desktop: panel merah 560px di kiri (foto redup, logo, judul, catatan privasi), form di kanan.
 * Seluler: bilah atas berisi tombol kembali dan logo di tengah, lalu form penuh lebar.
 */
/**
 * Judul halaman form akun: H2 di desktop, Mobile/H1 di seluler.
 * `deskripsiSeluler` dipakai bila frame Mobile memakai kalimat yang berbeda.
 */
export function JudulAkun({
  judul,
  deskripsi,
  deskripsiSeluler,
}: {
  judul: string;
  deskripsi: ReactNode;
  deskripsiSeluler?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-m-h1 sm:text-h2">{judul}</h1>
      <p className="text-body-m text-fg-secondary">
        {deskripsiSeluler ? (
          <>
            <span className="sm:hidden">{deskripsiSeluler}</span>
            <span className="max-sm:hidden">{deskripsi}</span>
          </>
        ) : (
          deskripsi
        )}
      </p>
    </div>
  );
}

export function KerangkaAkun({
  judul,
  deskripsi,
  children,
}: {
  judul: string;
  deskripsi: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh bg-white">
      <aside className="relative hidden w-[560px] shrink-0 flex-col justify-between overflow-hidden bg-brand p-14 text-white lg:flex">
        <Image
          src={fotoPanel}
          alt=""
          fill
          priority
          sizes="560px"
          placeholder="blur"
          className="pointer-events-none object-cover opacity-14"
        />
        <div className="relative">
          <Logo tone="paper" />
        </div>
        <div className="relative flex flex-col gap-4">
          <p className="text-h1">{judul}</p>
          <p className="text-body-m font-medium">{deskripsi}</p>
        </div>
        <p className="relative flex items-center gap-2.5 text-body-s font-medium">
          <ShieldCheck className="size-[18px] shrink-0 stroke-[1.75]" aria-hidden />
          Foto KTP-el dan swafoto hanya diproses untuk verifikasi dan tidak disimpan.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 py-3 lg:hidden">
          <TombolKembali />
          <Logo />
          <span aria-hidden className="size-10" />
        </header>
        <main
          id="isi"
          className="flex flex-1 flex-col items-center px-6 pt-3 pb-10 lg:justify-center lg:px-12 lg:py-[72px]"
        >
          <div className="flex w-full max-w-[480px] flex-col gap-5 lg:gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
