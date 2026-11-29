import { notFound } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button, EmptyState, GalatMuat } from "@/components/ui";

/** Tampilan galat bersama halaman detail Petugas (P05 sampai P08). */
export function GalatPetugas({ kode, idPermintaan }: { kode?: string; idPermintaan?: string | null }) {
  if (kode === "TIDAK_DITEMUKAN") notFound();
  if (kode === "AKSES_DITOLAK") {
    return (
      <div className="kontainer py-16">
        <div className="rounded-lg bg-white">
          <EmptyState
            ikon={<ShieldAlert />}
            judul="Petisi ini bukan untuk instansi Anda"
            keterangan="Petugas hanya dapat membuka petisi yang ditujukan ke instansinya."
            aksi={<Button href="/instansi">Kembali ke kotak masuk</Button>}
          />
        </div>
      </div>
    );
  }
  return (
    <div className="kontainer py-16">
      <GalatMuat idPermintaan={idPermintaan} />
    </div>
  );
}
