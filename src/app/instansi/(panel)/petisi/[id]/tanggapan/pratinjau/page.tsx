import { AlertTriangle } from "lucide-react";
import { ambilDetailPetugas } from "@/components/instansi/ambilDetailPetugas";
import { GalatPetugas } from "@/components/instansi/GalatPetugas";
import { MIN_PENJELASAN } from "@/components/instansi/batas";
import { TerbitkanTanggapan } from "@/components/instansi/TerbitkanTanggapan";
import { KartuTanggapan } from "@/components/petisi/detail/Bagian";
import { Button, EmptyState } from "@/components/ui";

export const metadata = { title: "Pratinjau tanggapan" };

/** SCR-P07 Pratinjau Tanggapan: draf ditampilkan seperti di halaman publik, lalu diterbitkan lewat MOD-07. */
export default async function Page({ params }: PageProps<"/instansi/petisi/[id]/tanggapan/pratinjau">) {
  const { id } = await params;
  const h = await ambilDetailPetugas(id);
  if (!h.petisi) return <GalatPetugas kode={h.kode} idPermintaan={h.idPermintaan} />;
  const d = h.petisi;
  const draf = d.draf_tanggapan;

  if (!draf) {
    return (
      <div className="mx-auto w-full max-w-[840px] px-6 py-16">
        <div className="rounded-lg bg-white">
          <EmptyState
            judul="Belum ada draf tanggapan"
            keterangan="Tulis dan simpan tanggapan dulu sebelum melihat pratinjau."
            aksi={<Button href={`/instansi/petisi/${d.id}/tanggapan`}>Tulis tanggapan</Button>}
          />
        </div>
      </div>
    );
  }

  const panjang = (draf.penjelasan ?? "").trim().length;
  const kurang = [
    !draf.sikap && "sikap instansi belum dipilih",
    panjang < MIN_PENJELASAN && `penjelasan baru ${panjang} dari minimal ${MIN_PENJELASAN} karakter`,
  ].filter(Boolean);
  // Pratinjau memakai tanggal hari ini sebagai tanggal terbit.
  const pratinjau = { ...draf, terbit_pada: new Date().toISOString() };

  return (
    <div className="mx-auto flex w-full max-w-[840px] flex-col gap-5 px-6 pt-6 pb-16 lg:pt-10 lg:pb-24">
      <TerbitkanTanggapan
        id={d.id}
        sikap={draf.sikap ?? null}
        jumlahLampiran={draf.lampiran.length}
        panjangPenjelasan={panjang}
        siap={kurang.length === 0}
      />
      {kurang.length > 0 && (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-md bg-warning-subtle p-4 text-body-s text-warning-strong [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          <AlertTriangle aria-hidden />
          Belum bisa diterbitkan: {kurang.join(", ")}. Kembali ubah untuk melengkapi.
        </p>
      )}
      <section className="rounded-lg bg-white p-5 sm:p-8" aria-labelledby="judul-pratinjau">
        <h1 id="judul-pratinjau" className="mb-4 text-h2 max-sm:text-h3">
          Tanggapan resmi
        </h1>
        <div className="[&>article]:bg-white [&>article]:p-0">
          <KartuTanggapan t={pratinjau} />
        </div>
      </section>
    </div>
  );
}
