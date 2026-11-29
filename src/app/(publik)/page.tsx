import { Suspense } from "react";
import { AjakanBuat } from "@/components/beranda/AjakanBuat";
import { CaraKerja } from "@/components/beranda/CaraKerja";
import { Hero } from "@/components/beranda/Hero";
import { PitaDijawab } from "@/components/beranda/PitaDijawab";
import { KerangkaDikawal, SedangDikawal } from "@/components/beranda/SedangDikawal";
import { BerandaWarga } from "@/components/beranda/warga/BerandaWarga";
import { FILTER_LINIMASA, type FilterLinimasa } from "@/components/beranda/warga/filter";
import { getProfil } from "@/lib/auth";
import { satu } from "@/lib/url";

/**
 * SCR-G01 Beranda (Guest). Bila masuk sebagai warga, tampil SCR-W00 Beranda Warga.
 * Hero dan bagian statis langsung tampil; data dari API dimuat di dalam Suspense dengan kerangka.
 */
export default async function BerandaPage({ searchParams }: PageProps<"/">) {
  const profil = await getProfil();
  if (profil?.peran === "warga") {
    const f = satu((await searchParams).filter);
    const filter: FilterLinimasa = FILTER_LINIMASA.some((x) => x.value === f)
      ? (f as FilterLinimasa)
      : "newest";
    return <BerandaWarga profil={profil} filter={filter} />;
  }

  return (
    <>
      <Hero />
      <Suspense fallback={<div className="h-[52px] bg-inverse lg:h-[60px]" aria-hidden />}>
        <PitaDijawab />
      </Suspense>
      <Suspense fallback={<KerangkaDikawal />}>
        <SedangDikawal />
      </Suspense>
      <CaraKerja />
      <AjakanBuat masuk={!!profil} />
    </>
  );
}
