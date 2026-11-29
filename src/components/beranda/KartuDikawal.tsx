import Link from "next/link";
import { ImageIcon } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka, sisaHari } from "@/lib/format";

type Ringkasan = components["schemas"]["RingkasanPetisiDto"];

/**
 * Kartu "Sedang dikawal" di Beranda (Petition Card varian unggulan dan ringkas di Figma).
 * besar: gambar lebar di atas, judul H3. kecil: gambar 104x104 di kiri, judul H4.
 * Sesuai aturan layar, kartu tidak menampilkan nomor petisi.
 */
export function KartuDikawal({ petisi, ukuran }: { petisi: Ringkasan; ukuran: "besar" | "kecil" }) {
  const sisa = sisaHari(petisi.tanggal_tutup);
  const besar = ukuran === "besar";
  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-lg bg-white transition-shadow hover:shadow-float",
        besar ? "flex flex-col" : "flex items-start gap-4 p-3 pr-4 sm:gap-5",
      )}
    >
      <Gambar src={petisi.gambar_utama} besar={besar} />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          besar ? "gap-2 p-5 sm:px-7 sm:pt-6 sm:pb-7" : "gap-1.5 py-1",
        )}
      >
        <h3 className={cn("text-fg", besar ? "text-h3 sm:text-h2" : "line-clamp-3 text-h4")}>
          <Link href={`/petisi/${petisi.nomor}`} className="after:absolute after:inset-0">
            {petisi.judul}
          </Link>
        </h3>
        <p className={cn("text-fg-secondary", besar ? "text-body-m" : "text-body-s")}>
          {petisi.instansi.nama}
        </p>
        <p className={cn("flex flex-wrap items-baseline gap-x-2", besar ? "mt-2" : "mt-1")}>
          <span className="text-number-m text-fg">{formatAngka(petisi.jumlah_dukungan)}</span>
          <span className="text-body-s text-fg-tertiary">dukungan{sisa ? ` · ${sisa} hari lagi` : ""}</span>
        </p>
      </div>
    </article>
  );
}

function Gambar({ src, besar }: { src?: string | null; besar: boolean }) {
  const cls = besar ? "aspect-[690/460] w-full sm:aspect-[690/460]" : "size-[104px] shrink-0 rounded-md";
  if (!src) {
    return (
      <div aria-hidden className={cn(cls, "flex items-center justify-center bg-muted text-fg-tertiary")}>
        <ImageIcon className="size-6 stroke-[1.5]" />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" className={cn(cls, "bg-muted object-cover")} />;
}
