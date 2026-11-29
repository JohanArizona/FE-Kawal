import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Building2, CalendarDays, ChevronRight } from "lucide-react";
import {
  AlasanPenolakan,
  Bagian,
  LinimasaPetisi,
  Sebaran,
  TanggapanResmi,
} from "@/components/petisi/detail/Bagian";
import { Galeri } from "@/components/petisi/detail/Galeri";
import { Karosel } from "@/components/petisi/detail/Karosel";
import { KartuDukungan } from "@/components/petisi/detail/KartuDukungan";
import { Diskusi } from "@/components/petisi/diskusi/Diskusi";
import { TombolAsisten } from "@/components/asisten/TombolAsisten";
import { GalatMuat, StatusTag } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { getProfil } from "@/lib/auth";
import { formatTanggal } from "@/lib/format";
import { idPetisi } from "@/lib/petisi";

const SITUS = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kawal.site";

/** Detail dimuat sekali per render, dipakai generateMetadata dan halaman. */
const ambilDetail = cache(async (nomor: string) => {
  const api = await apiServer();
  try {
    return {
      petisi: unwrap(await api.GET("/api/v1/petitions/{number}", { params: { path: { number: nomor } } })),
    };
  } catch (e) {
    if (e instanceof ApiError && (e.kode === "TIDAK_DITEMUKAN" || e.status === 404)) return { petisi: null };
    return { petisi: null, galat: e instanceof ApiError ? e.idPermintaan : null, gagal: true as const };
  }
});

export async function generateMetadata({ params }: PageProps<"/petisi/[nomor]">): Promise<Metadata> {
  const { nomor } = await params;
  const { petisi } = await ambilDetail(decodeURIComponent(nomor));
  if (!petisi) return { title: "Petisi tidak ditemukan" };
  const { og } = petisi;
  return {
    title: og.judul,
    description: og.deskripsi,
    openGraph: {
      title: og.judul,
      description: og.deskripsi,
      type: "article",
      url: `${SITUS}/petisi/${petisi.nomor}`,
      images: og.gambar ? [{ url: og.gambar }] : undefined,
    },
    twitter: {
      card: og.gambar ? "summary_large_image" : "summary",
      title: og.judul,
      description: og.deskripsi,
    },
  };
}

/**
 * SCR-G03 / W06 / W06b / G07 Detail Petisi. Satu rute untuk semua keadaan; tampilan ditentukan dari
 * status, dukungan_saya, lewat_tenggat, dipertimbangkan_dpr, dan penolakan.
 */
export default async function Page({ params }: PageProps<"/petisi/[nomor]">) {
  const nomor = decodeURIComponent((await params).nomor);
  const [hasil, profil] = await Promise.all([ambilDetail(nomor), getProfil()]);
  if ("gagal" in hasil && hasil.gagal) {
    return (
      <div className="kontainer py-16">
        <GalatMuat idPermintaan={hasil.galat} />
      </div>
    );
  }
  const d = hasil.petisi;
  if (!d) notFound();

  const ditolak = d.status === "ditolak";
  const api = await apiServer();
  const [sebaran, linimasa] = await Promise.all([
    ditolak
      ? Promise.resolve(null)
      : api
          .GET("/api/v1/petitions/{number}/distribution", { params: { path: { number: d.nomor } } })
          .then((r) => r.data ?? null),
    api
      .GET("/api/v1/petitions/{number}/timeline", { params: { path: { number: d.nomor } } })
      .then((r) => r.data ?? null),
  ]);
  const url = `${SITUS}/petisi/${d.nomor}`;

  return (
    <div className="bg-subtle">
      <div className="kontainer pt-6 pb-16 lg:pt-8 lg:pb-24">
        <nav aria-label="Remah roti" className="hidden lg:block">
          <ol className="flex items-center gap-2 text-body-s text-fg-secondary">
            <li>
              <Link href={ditolak ? "/ditolak" : "/petisi"} className="hover:text-fg hover:underline">
                {ditolak ? "Petisi Ditolak" : "Jelajah"}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-3.5 stroke-[1.75]" />
            </li>
            <li>
              <Link
                href={`/petisi?category=${encodeURIComponent(d.kategori.kode)}`}
                className="hover:text-fg hover:underline"
              >
                {d.kategori.nama}
              </Link>
            </li>
          </ol>
        </nav>

        <header className="flex flex-col gap-3 lg:mt-5 lg:gap-4">
          <p className="flex flex-wrap items-center gap-2.5">
            <StatusTag status={d.status} />
            {d.lewat_tenggat && <StatusTag status="lewat_tenggat" />}
            {d.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
            <span className="text-label-s text-fg-tertiary">No. {d.nomor}</span>
          </p>
          <h1 className="max-w-[900px] text-m-h1 lg:text-h1">{d.judul}</h1>
          <ul className="flex flex-col gap-1.5 text-body-s text-fg-secondary sm:flex-row sm:flex-wrap sm:gap-x-5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
            <li className="flex items-center gap-1.5">
              <Building2 aria-hidden /> Kepada {d.instansi.nama}
            </li>
            {ditolak && d.penolakan ? (
              <li className="flex items-center gap-1.5">
                <CalendarDays aria-hidden /> Ditolak {formatTanggal(d.penolakan.tanggal)}
              </li>
            ) : (
              d.tanggal_aktif && (
                <li className="flex items-center gap-1.5">
                  <CalendarDays aria-hidden /> Tayang {formatTanggal(d.tanggal_aktif)}
                </li>
              )
            )}
          </ul>
        </header>

        <div className="mt-6 grid gap-4 lg:mt-10 lg:grid-cols-[minmax(0,690px)_384px] lg:justify-between lg:gap-x-6 lg:gap-y-0">
          {d.gambar.length > 0 && (
            <div className="lg:rounded-t-lg lg:bg-white lg:px-10 lg:pt-10">
              <Galeri gambar={d.gambar} judul={d.judul} />
            </div>
          )}

          <aside
            aria-label="Dukungan petisi"
            className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
          >
            <KartuDukungan petisi={d} profil={profil} url={url} />
          </aside>

          <article
            className={
              d.gambar.length > 0
                ? "flex flex-col gap-8 rounded-lg bg-white p-5 sm:p-8 lg:rounded-t-none lg:px-10 lg:pt-10 lg:pb-10"
                : "flex flex-col gap-8 rounded-lg bg-white p-5 sm:p-8 lg:p-10"
            }
          >
            <p className="text-body-l whitespace-pre-line text-fg max-sm:text-body-m">{d.isi}</p>

            {!ditolak && (
              <Bagian id="sebaran" judul="Sebaran dukungan">
                {sebaran ? (
                  <Sebaran data={sebaran.data} />
                ) : (
                  <p className="text-body-s text-fg-tertiary">Sebaran dukungan belum dapat dimuat.</p>
                )}
              </Bagian>
            )}

            <Bagian id="linimasa" judul="Linimasa">
              {linimasa ? (
                <LinimasaPetisi data={linimasa.data} petisi={d} />
              ) : (
                <p className="text-body-s text-fg-tertiary">Linimasa belum dapat dimuat.</p>
              )}
            </Bagian>

            {ditolak && d.penolakan ? (
              <Bagian id="alasan" judul="Alasan penolakan">
                <AlasanPenolakan penolakan={d.penolakan} />
              </Bagian>
            ) : (
              <Bagian id="tanggapan" judul="Tanggapan resmi">
                <TanggapanResmi petisi={d} />
              </Bagian>
            )}

            {/* Diskusi (FE 2) merender section, judul, dan id="diskusi" sendiri. */}
            <div className="border-t border-line pt-8">
              <Diskusi nomor={d.nomor} status={d.status} profil={profil} />
            </div>
          </article>
        </div>
      </div>

      <Suspense fallback={null}>
        <Rekomendasi nomor={d.nomor} kategori={d.kategori.kode} instansi={d.instansi.kode} />
      </Suspense>

      {!ditolak && (
        <TombolAsisten
          petisi={{ id: idPetisi(d), nomor: d.nomor, judul: d.judul, contoh_pertanyaan: d.contoh_pertanyaan }}
          varian="tombol"
        />
      )}
    </div>
  );
}

/** Petisi lain dengan kategori sama, lalu instansi sama, lalu terbaru bila kurang. Maksimal 6, tanpa petisi ini. */
async function Rekomendasi({
  nomor,
  kategori,
  instansi,
}: {
  nomor: string;
  kategori: string;
  instansi: string;
}) {
  const api = await apiServer();
  const ambil = (q: { category?: string; agency?: string }) =>
    api
      .GET("/api/v1/petitions", { params: { query: { ...q, per_page: 7 } } })
      .then((r) => r.data?.data ?? [])
      .catch(() => []);
  const [satu, dua, cadangan] = await Promise.all([
    ambil({ category: kategori }),
    ambil({ agency: instansi }),
    ambil({}),
  ]);
  // Bila kategori dan instansi yang sama kurang dari 3, lengkapi dengan petisi terbaru.
  const daftar = [...satu, ...dua, ...(satu.length + dua.length < 4 ? cadangan : [])]
    .filter((p, i, arr) => p.nomor !== nomor && arr.findIndex((x) => x.nomor === p.nomor) === i)
    .slice(0, 6);
  if (daftar.length === 0) return null;
  return <Karosel petisi={daftar} />;
}
