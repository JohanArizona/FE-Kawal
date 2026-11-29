import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { EmptyState, GalatMuat, Skeleton } from "@/components/ui";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { ambilBeranda } from "./data";
import { KartuDikawal } from "./KartuDikawal";

/** Bagian "Sedang dikawal": satu kartu besar dan tiga kartu kecil dari GET /api/v1/home. */
export function KerangkaDikawal() {
  return (
    <BingkaiDikawal>
      <div className="grid gap-6 lg:grid-cols-[690fr_384fr] lg:gap-[126px]">
        <div className="overflow-hidden rounded-lg bg-white">
          <Skeleton className="aspect-[690/460] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-7">
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:gap-6">
          {[0, 1, 2].map((n) => (
            <div key={n} className="flex gap-5 rounded-lg bg-white p-3">
              <Skeleton className="size-[104px] shrink-0" />
              <div className="flex flex-1 flex-col gap-2 py-1">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </BingkaiDikawal>
  );
}

export async function SedangDikawal() {
  let daftar;
  try {
    daftar = (await ambilBeranda()).sedang_dikawal;
  } catch (e) {
    return (
      <BingkaiDikawal>
        <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />
      </BingkaiDikawal>
    );
  }

  if (daftar.length === 0) {
    return (
      <BingkaiDikawal>
        <div className="rounded-lg bg-white">
          <EmptyState
            judul="Belum ada petisi yang dikawal"
            keterangan="Petisi yang sedang menunggu atau sudah mendapat tanggapan akan tampil di sini."
          />
        </div>
      </BingkaiDikawal>
    );
  }

  const [utama, ...lain] = daftar;
  return (
    <BingkaiDikawal>
      <div className="grid items-start gap-4 lg:grid-cols-[690fr_384fr] lg:gap-[126px]">
        <KartuDikawal petisi={utama} ukuran="besar" />
        {lain.length > 0 && (
          <div className="flex flex-col gap-4 lg:gap-6">
            {lain.slice(0, 3).map((p) => (
              <KartuDikawal key={p.nomor} petisi={p} ukuran="kecil" />
            ))}
          </div>
        )}
      </div>
    </BingkaiDikawal>
  );
}

function BingkaiDikawal({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="judul-dikawal" className="bg-subtle">
      <div className="kontainer py-16 lg:pt-40 lg:pb-[140px]">
        <div className="mb-8 flex items-end justify-between gap-4 lg:mb-14">
          <h2 id="judul-dikawal" className="text-h2 lg:text-h1">
            Sedang dikawal
          </h2>
          <TautanSemua className="hidden sm:inline-flex" />
        </div>
        {children}
        <TautanSemua className="mt-8 sm:hidden" />
      </div>
    </section>
  );
}

function TautanSemua({ className }: { className?: string }) {
  return (
    <Link
      href="/petisi"
      className={cn("inline-flex items-center gap-2 text-label-m text-fg hover:underline", className)}
    >
      Lihat semua petisi <ArrowRight className="size-[18px] stroke-[1.75]" aria-hidden />
    </Link>
  );
}
