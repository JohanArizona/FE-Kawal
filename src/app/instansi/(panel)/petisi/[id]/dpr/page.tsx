import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ambilDetailPetugas } from "@/components/instansi/ambilDetailPetugas";
import { FormDpr } from "@/components/instansi/FormDpr";
import { GalatPetugas } from "@/components/instansi/GalatPetugas";
import { Button, EmptyState, StatusTag } from "@/components/ui";
import { formatAngka } from "@/lib/format";

export const metadata = { title: "Catat tahap DPR" };

/** SCR-P08 Form Tahap DPR. Isi menyesuaikan status petisi. */
export default async function Page({ params }: PageProps<"/instansi/petisi/[id]/dpr">) {
  const { id } = await params;
  const h = await ambilDetailPetugas(id);
  if (!h.petisi) return <GalatPetugas kode={h.kode} idPermintaan={h.idPermintaan} />;
  const d = h.petisi;
  const mode =
    d.status === "ditanggapi" && d.dipertimbangkan_dpr
      ? "keputusan"
      : d.status === "dijadwalkan_dpr"
        ? "hasil"
        : null;

  return (
    <div className="mx-auto flex w-full max-w-[740px] flex-col gap-6 px-6 pt-6 pb-16 lg:pt-10 lg:pb-24">
      <Link
        href={`/instansi/petisi/${d.id}`}
        className="inline-flex w-fit items-center gap-1.5 text-label-s text-fg hover:underline [&_svg]:size-4 [&_svg]:stroke-[1.75]"
      >
        <ChevronLeft aria-hidden /> Detail petisi
      </Link>
      <header className="flex flex-col gap-3">
        <p className="flex flex-wrap items-center gap-2.5">
          <StatusTag status={d.status} />
          {d.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
        </p>
        <h1 className="text-m-h1 lg:text-h1">{mode === "hasil" ? "Catat hasil DPR" : "Catat tahap DPR"}</h1>
        <p className="text-body-m text-fg-secondary">
          {d.judul} · {formatAngka(d.jumlah_dukungan)} dukungan.{" "}
          {mode === "hasil"
            ? "Catat tautan hasil pembahasan setelah rapat DPR berlangsung."
            : "Catat apakah DPR menjadwalkan pembahasan petisi ini."}
        </p>
      </header>
      {mode ? (
        <FormDpr
          id={d.id}
          mode={mode}
          tanggalPembahasan={d.pembahasan_dpr?.tanggal_pembahasan}
          alatKelengkapan={d.pembahasan_dpr?.alat_kelengkapan}
          catatanDpr={d.pembahasan_dpr?.catatan}
        />
      ) : (
        <div className="rounded-lg bg-white">
          <EmptyState
            judul="Tahap DPR belum bisa dicatat"
            keterangan="Tahap DPR hanya untuk petisi Ditanggapi yang mencapai 100.000 dukungan, atau yang sudah dijadwalkan DPR."
            aksi={<Button href={`/instansi/petisi/${d.id}`}>Kembali ke detail</Button>}
          />
        </div>
      )}
    </div>
  );
}
