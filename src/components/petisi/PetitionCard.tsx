import Link from "next/link";
import { ImageIcon } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal, sisaHari, targetDukungan } from "@/lib/format";
import { Progress } from "@/components/ui/Progress";
import { StatusTag } from "@/components/ui/Tag";

type Ringkasan = components["schemas"]["RingkasanPetisiDto"];

/**
 * Kartu petisi (komponen "Petition Card Grid" di Figma).
 * layout="standar": kartu tegak 384px dengan gambar 16:9 di atas (grid Jelajah, Beranda).
 * layout="ringkas": kartu mendatar dengan gambar 132x108 di kiri (daftar, seluler).
 * Data langsung dari RingkasanPetisiDto (GET /api/v1/petitions, /api/v1/home).
 */
export function PetitionCard({
  petisi,
  layout = "standar",
  className,
}: {
  petisi: Ringkasan;
  layout?: "standar" | "ringkas";
  className?: string;
}) {
  const target = targetDukungan(petisi.jumlah_dukungan);
  const sisa = sisaHari(petisi.tanggal_tutup);
  const terbuka = ["aktif", "menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"].includes(petisi.status);
  const ringkas = layout === "ringkas";

  return (
    <article
      className={cn(
        "group relative min-w-0 overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-float",
        ringkas ? "flex items-center gap-4 py-3 pr-5 pl-3" : "flex flex-col",
        className,
      )}
    >
      <Gambar src={petisi.gambar_utama} ringkas={ringkas} />
      <div className={cn("flex min-w-0 flex-1 flex-col gap-2.5", !ringkas && "px-5 pt-[18px] pb-5")}>
        <div className="flex items-center gap-2">
          <StatusTag status={petisi.status} />
          {petisi.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
          <span className="ml-auto truncate text-label-s text-fg-tertiary">
            {petisi.tanggal_aktif ? `Tayang ${formatTanggal(petisi.tanggal_aktif)}` : petisi.nomor}
          </span>
        </div>
        <h3 className={cn("text-h4 text-fg", ringkas ? "line-clamp-1" : "line-clamp-2 min-h-[46px]")}>
          <Link
            href={`/petisi/${petisi.nomor}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {petisi.judul}
          </Link>
        </h3>
        <p className="truncate text-body-s text-fg-secondary">{petisi.instansi.nama}</p>
        <Progress
          value={petisi.jumlah_dukungan}
          max={target}
          label={`${formatAngka(petisi.jumlah_dukungan)} dari ${formatAngka(target)} dukungan`}
        />
        <div className="flex items-baseline justify-between gap-2">
          <p className="flex items-baseline gap-1.5">
            <span className="text-number-m text-fg">{formatAngka(petisi.jumlah_dukungan)}</span>
            <span className="text-body-s text-fg-tertiary">dari {formatAngka(target)}</span>
          </p>
          {terbuka && sisa !== null && sisa > 0 && (
            <span className="text-body-s text-fg-secondary">{sisa} hari lagi</span>
          )}
        </div>
      </div>
    </article>
  );
}

function Gambar({ src, ringkas }: { src?: string | null; ringkas: boolean }) {
  const cls = ringkas ? "h-[108px] w-[132px] shrink-0 rounded-md" : "aspect-[16/9] w-full";
  if (!src) {
    return (
      <div aria-hidden className={cn(cls, "flex items-center justify-center bg-muted text-fg-tertiary")}>
        <ImageIcon className="size-6 stroke-[1.5]" />
      </div>
    );
  }
  // Path relatif /api/v1/files/{id} dari API, dipakai apa adanya lewat rewrites.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={cn(cls, "bg-muted object-cover")} loading="lazy" />;
}
