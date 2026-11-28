import { ArrowRight } from "lucide-react";
import { Placeholder } from "@/components/layout/Placeholder";
import { PetitionCard } from "@/components/petisi/PetitionCard";
import { Button, SearchBox, Stat } from "@/components/ui";
import { unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { getProfil } from "@/lib/auth";
import { formatAngka } from "@/lib/format";

/**
 * SCR-G01 Beranda (Guest) dan SCR-W00 Beranda Warga.
 * Versi awal ini sekaligus contoh alur data dari server: apiServer() -> GET -> unwrap() -> komponen.
 * Tampilan lengkap sesuai Figma dikerjakan FE 1 di Sprint 1.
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

  const api = await apiServer();
  const [beranda, stat] = await Promise.all([
    api.GET("/api/v1/home").then(unwrap),
    api.GET("/api/v1/stats").then(unwrap),
  ]);

  return (
    <>
      <section className="bg-brand text-white">
        <div className="kontainer flex flex-col gap-10 py-16 lg:py-24">
          <div className="flex max-w-[820px] flex-col gap-6">
            <p className="text-eyebrow text-brand-muted uppercase">Petisi resmi untuk pemerintah</p>
            <h1 className="text-m-display lg:text-display-l">Suara warga yang wajib dijawab.</h1>
            <p className="max-w-[620px] text-body-l text-brand-muted">
              Petisi yang mencapai 10.000 dukungan wajib ditanggapi instansi tujuan dalam 30 hari.
            </p>
          </div>
          <SearchBox
            size="hero"
            className="max-w-[640px]"
            placeholder="Cari petisi, misalnya batas usia kerja"
          />
          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <Stat
              theme="on-brand"
              angka={formatAngka(stat.petisi_aktif)}
              keterangan="petisi aktif saat ini"
            />
            <Stat
              theme="on-brand"
              angka={formatAngka(stat.petisi_ditanggapi)}
              keterangan="petisi sudah ditanggapi"
            />
            <Stat
              theme="on-brand"
              angka={formatAngka(stat.total_dukungan)}
              keterangan="total dukungan warga"
            />
          </div>
        </div>
      </section>

      <section className="kontainer py-16 lg:py-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-h2">Sedang dikawal</h2>
          <Button href="/petisi" variant="outline" iconRight={<ArrowRight />}>
            Lihat semua
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {beranda.sedang_dikawal.map((p) => (
            <PetitionCard key={p.nomor} petisi={p} />
          ))}
        </div>
      </section>
    </>
  );
}
