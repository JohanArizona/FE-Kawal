import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ambilDetailPetugas } from "@/components/instansi/ambilDetailPetugas";
import { FormTanggapan } from "@/components/instansi/FormTanggapan";
import { GalatPetugas } from "@/components/instansi/GalatPetugas";
import { Button, EmptyState } from "@/components/ui";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Tulis tanggapan resmi" };

/** SCR-P06 Form Tanggapan. Draf awal dan ETag diambil di server, lalu form klien menyimpan otomatis. */
export default async function Page({ params }: PageProps<"/instansi/petisi/[id]/tanggapan">) {
  const { id } = await params;
  const h = await ambilDetailPetugas(id);
  if (!h.petisi) return <GalatPetugas kode={h.kode} idPermintaan={h.idPermintaan} />;
  const d = h.petisi;
  const bisa = ["menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"].includes(d.status);
  const kepala = (
    <header className="flex flex-col gap-2">
      <h1 className="text-m-h1 lg:text-h1">
        {d.status === "menunggu_tanggapan" ? "Tulis tanggapan resmi" : "Perbarui tanggapan resmi"}
      </h1>
      <p className="text-body-m text-fg-secondary lg:text-body-l">
        {d.judul}
        {d.tenggat_tanggapan &&
          d.status === "menunggu_tanggapan" &&
          ` · tenggat ${formatTanggal(d.tenggat_tanggapan)}`}
      </p>
    </header>
  );

  return (
    <div className="mx-auto flex w-full max-w-[840px] flex-col gap-6 px-6 pt-6 pb-16 lg:pt-10 lg:pb-24">
      <Link
        href={`/instansi/petisi/${d.id}`}
        className="inline-flex w-fit items-center gap-1.5 text-label-s text-fg hover:underline [&_svg]:size-4 [&_svg]:stroke-[1.75]"
      >
        <ChevronLeft aria-hidden /> Detail petisi
      </Link>
      {!bisa && kepala}
      {bisa ? (
        <FormTanggapan id={d.id} draf={d.draf_tanggapan ?? null} etagAwal={h.etag} kepala={kepala} />
      ) : (
        <div className="rounded-lg bg-white">
          <EmptyState
            judul="Petisi ini tidak menunggu tanggapan"
            keterangan="Tanggapan hanya bisa ditulis untuk petisi yang mencapai 10.000 dukungan dan masih dalam tahap tanggapan."
            aksi={<Button href={`/instansi/petisi/${d.id}`}>Kembali ke detail</Button>}
          />
        </div>
      )}
    </div>
  );
}
