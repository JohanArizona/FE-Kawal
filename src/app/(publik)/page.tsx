import { Suspense } from "react";
import { Placeholder } from "@/components/layout/Placeholder";
import { AjakanBuat } from "@/components/beranda/AjakanBuat";
import { CaraKerja } from "@/components/beranda/CaraKerja";
import { Hero } from "@/components/beranda/Hero";
import { PitaDijawab } from "@/components/beranda/PitaDijawab";
import { KerangkaDikawal, SedangDikawal } from "@/components/beranda/SedangDikawal";
import { getProfil } from "@/lib/auth";

/**
 * SCR-G01 Beranda (Guest). Bila masuk sebagai warga, tampil SCR-W00 Beranda Warga.
 * Hero dan bagian statis langsung tampil; data dari API dimuat di dalam Suspense dengan kerangka.
 */
export default async function BerandaPage() {
  const profil = await getProfil();
  if (profil?.peran === "warga") {
    return (
      <Placeholder
        kode="SCR-W00"
        judul="Beranda Warga · Linimasa"
        pemilik="FE 1"
        catatan="GET /api/v1/me/feed dengan filter=newest|near_10000|newly_responded|new_petitions"
      />
    );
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
