import { Suspense } from "react";
import { Info } from "lucide-react";
import { BarisDaftar, KerangkaBaris } from "@/components/petisi/BarisDaftar";
import { Button, EmptyState, GalatMuat, Pagination, StatusTag } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { formatTanggal } from "@/lib/format";
import { satu } from "@/lib/url";

export const metadata = { title: "Petisi ditolak" };

const UKURAN = 12;

/**
 * SCR-G06 Petisi Ditolak. Alasan penolakan ditampilkan terbuka. Seluruh baris menuju Detail Petisi
 * (keadaan G07). Tanpa tombol Dukung.
 */
export default async function Page({ searchParams }: PageProps<"/ditolak">) {
  const halaman = Math.max(1, Math.floor(Number(satu((await searchParams).page))) || 1);
  return (
    <div className="kontainer flex flex-col gap-6 pt-8 pb-16 lg:gap-8 lg:pt-16 lg:pb-24">
      <header className="flex flex-col gap-2 lg:gap-3">
        <h1 className="text-m-h1 lg:text-h1">Petisi ditolak</h1>
        <p className="text-body-m text-fg-secondary lg:text-body-l">
          <span className="sm:hidden">Alasan penolakan ditampilkan terbuka.</span>
          <span className="hidden sm:inline">
            Petisi yang tidak memenuhi aturan pemuatan. Alasan ditampilkan terbuka agar warga dapat
            memperbaiki atau mendukung petisi serupa.
          </span>
        </p>
      </header>
      <p className="flex items-start gap-2.5 rounded-md bg-subtle px-4 py-3 text-body-s text-fg-secondary [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
        <Info aria-hidden />
        <span className="sm:hidden">Petisi ditolak tidak dapat didukung.</span>
        <span className="hidden sm:inline">
          Petisi ditolak tidak dapat didukung. Gunakan tautan petisi serupa di halaman detail bila tersedia.
        </span>
      </p>
      <Suspense key={halaman} fallback={<KerangkaBaris />}>
        <Daftar halaman={halaman} />
      </Suspense>
    </div>
  );
}

async function Daftar({ halaman }: { halaman: number }) {
  let hasil;
  try {
    const api = await apiServer();
    hasil = unwrap(
      await api.GET("/api/v1/petitions/rejected", { params: { query: { page: halaman, per_page: UKURAN } } }),
    );
  } catch (e) {
    return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
  }

  if (hasil.data.length === 0) {
    return (
      <EmptyState
        judul="Belum ada petisi yang ditolak."
        keterangan="Petisi yang tidak memenuhi aturan pemuatan akan tampil di sini beserta alasannya."
        aksi={
          <Button href="/info/aturan" variant="outline">
            Baca aturan petisi
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="-mt-2">
        {hasil.data.map((p) => (
          <BarisDaftar
            key={p.id}
            href={`/petisi/${p.nomor}`}
            gambar={p.gambar_utama}
            judul={p.judul}
            label={
              <>
                <StatusTag status="ditolak" />
                <span className="text-label-s text-fg-tertiary">
                  Ditolak {formatTanggal(p.tanggal_ditolak)}
                </span>
              </>
            }
            tautan={[{ href: `/petisi/${p.nomor}#alasan`, label: "Lihat detail penolakan" }]}
          >
            <p className="text-body-s">
              <span className="text-fg-tertiary">Alasan: </span>
              <span className="text-fg">{p.alasan_teks.join(", ")}</span>
            </p>
          </BarisDaftar>
        ))}
      </div>
      <Pagination
        halaman={halaman}
        total={hasil.meta.total}
        ukuran={UKURAN}
        href={(h) => (h > 1 ? `/ditolak?page=${h}` : "/ditolak")}
      />
    </>
  );
}
