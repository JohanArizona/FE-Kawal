import Image from "next/image";
import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/cn";
import fotoLatar from "@/components/akun/gambar/panel-akun.jpg";

export type DasarStaf = "/admin" | "/instansi";

export const AREA_STAF: Record<DasarStaf, { peran: "admin" | "petugas"; label: string; catatan: string }> = {
  "/admin": {
    peran: "admin",
    label: "Admin",
    catatan: "Akses khusus Admin Kawal. Setiap aktivitas tercatat.",
  },
  "/instansi": {
    peran: "petugas",
    label: "Petugas",
    catatan: "Akses khusus Petugas instansi. Setiap aktivitas tercatat.",
  },
};

/**
 * Kerangka halaman masuk staf (SCR-A01, A02, A09, A09b dan versi Petugas):
 * latar merah dengan foto redup, kartu putih 440px di tengah, catatan akses di bawah kartu.
 * Pakai di layout admin/(auth) dan instansi/(auth).
 */
export function KerangkaStaf({ dasar, children }: { dasar: DasarStaf; children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden bg-brand px-4 py-10">
      <Image
        src={fotoLatar}
        alt=""
        fill
        priority
        sizes="100vw"
        placeholder="blur"
        className="pointer-events-none object-cover opacity-14"
      />
      <main
        id="isi"
        className="relative flex w-full max-w-[440px] flex-col gap-6 rounded-lg bg-white p-10 shadow-float max-sm:p-6"
      >
        {children}
      </main>
      <p className="relative flex items-center gap-2 text-center text-body-s text-white">
        <Lock className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
        {AREA_STAF[dasar].catatan}
      </p>
    </div>
  );
}

/** Logo dengan label area ("Admin") atau langkah ("Langkah 1 dari 2") di kepala kartu. */
export function KepalaKartu({ label, nada = "area" }: { label: string; nada?: "area" | "langkah" }) {
  return (
    <div className="flex items-center gap-3">
      <Logo href={null} />
      <span
        className={cn(
          "rounded-full px-2.5 py-1 text-label-s",
          nada === "area" ? "bg-inverse text-white" : "bg-subtle text-fg-secondary",
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function JudulKartu({ judul, deskripsi }: { judul: string; deskripsi: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-h2 max-sm:text-h3">{judul}</h1>
      <p className="text-body-m text-fg-secondary">{deskripsi}</p>
    </div>
  );
}
