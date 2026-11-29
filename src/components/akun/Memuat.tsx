import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { Peringatan } from "./Peringatan";

const Balok = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn("block animate-pulse rounded-md bg-muted", className)} />
);

/** Kerangka abu-abu selama halaman membaca sesi pendaftaran di peramban. */
export function KerangkaForm({ baris = 2 }: { baris?: number }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Memuat">
      <div className="flex flex-col gap-3">
        <Balok className="h-9 w-3/4" />
        <Balok className="h-5 w-full" />
      </div>
      {Array.from({ length: baris }, (_, i) => (
        <Balok key={i} className="h-14 w-full" />
      ))}
      <Balok className="h-[52px] w-full rounded-full" />
    </div>
  );
}

/** Sesi pendaftaran tidak ada atau sudah lewat 30 menit. */
export function SesiBerakhir({ href = "/daftar", pesan }: { href?: string; pesan?: string }) {
  const daftar = href.startsWith("/daftar");
  return (
    <div className="flex flex-col gap-5">
      <Peringatan>
        {pesan ??
          (daftar
            ? "Sesi pendaftaran sudah berakhir. Pendaftaran berlaku 30 menit, silakan isi data diri lagi."
            : "Sesi masuk sudah berakhir. Silakan masukkan email Anda lagi.")}
      </Peringatan>
      <Link href={href} className={buttonClass({ size: "l", block: true })}>
        {daftar ? "Mulai pendaftaran lagi" : "Kembali ke Masuk"}
      </Link>
    </div>
  );
}
