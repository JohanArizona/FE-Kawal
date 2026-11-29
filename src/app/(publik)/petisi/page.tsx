import { Suspense, type ReactNode } from "react";
import { DaftarHasil } from "@/components/petisi/cari/DaftarHasil";
import { PilihFilter } from "@/components/petisi/cari/PilihFilter";
import { SaringSeluler } from "@/components/petisi/cari/SaringSeluler";
import { Button, EmptyState, GalatMuat, Pagination, SearchBox, Skeleton } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { formatAngka } from "@/lib/format";
import { STATUS_PETISI } from "@/lib/status";
import { satu, ubahQuery } from "@/lib/url";

export const metadata = { title: "Jelajah petisi" };

const UKURAN = 12;

/** Status yang bisa dicari publik. Draf, menunggu pemeriksaan, dan ditolak tidak tampil di Jelajah. */
const STATUS_PUBLIK = [
  "aktif",
  "menunggu_tanggapan",
  "ditanggapi",
  "dijadwalkan_dpr",
  "tidak_dibahas",
  "selesai",
  "ditutup",
] as const;

const URUTAN = [
  { value: "newest", label: "Terbaru" },
  { value: "most_supported", label: "Dukungan terbanyak" },
  { value: "closing_soon", label: "Segera ditutup" },
];

type Query = {
  q?: string;
  category?: string;
  agency?: string;
  status?: string;
  sort?: string;
  page?: string;
};

/** SCR-G02 Hasil Pencarian (Jelajah petisi). Semua filter tersimpan di URL. */
export default async function Page({ searchParams }: PageProps<"/petisi">) {
  const sp = await searchParams;
  const query: Query = {
    q: satu(sp.q)?.trim().slice(0, 200) || undefined,
    category: satu(sp.category) || undefined,
    agency: satu(sp.agency) || undefined,
    status: satu(sp.status) || undefined,
    sort: satu(sp.sort) || undefined,
    page: satu(sp.page) || undefined,
  };
  const href = (ubah: Partial<Record<keyof Query, string | null>>) => ubahQuery("/petisi", query, ubah);

  const api = await apiServer();
  const [kat, ins] = await Promise.all([
    api.GET("/api/v1/categories").then((r) => r.data?.data ?? []),
    api.GET("/api/v1/agencies").then((r) => r.data?.data ?? []),
  ]);
  /** Opsi filter beserta tautannya. Dihitung di server karena PilihFilter komponen klien. */
  const opsi = (kunci: keyof Query, d: { value: string; label: string }[]) =>
    d.map((x) => ({ ...x, href: href({ [kunci]: x.value }) }));
  const dariKode = (d: { kode: string; nama: string }[]) => d.map((x) => ({ value: x.kode, label: x.nama }));

  return (
    <div className="bg-subtle">
      <div className="kontainer flex flex-col gap-6 pt-8 pb-16 lg:gap-8 lg:pt-16 lg:pb-24">
        <header className="flex flex-col gap-2 lg:gap-3">
          <h1 className="text-m-h1 lg:text-h1">Jelajah petisi</h1>
          <p className="text-body-m text-fg-secondary">
            Cari petisi berdasarkan kata kunci, kategori, instansi, atau status.
          </p>
        </header>

        <SearchBox
          size="halaman"
          defaultValue={query.q}
          placeholder="Cari petisi, instansi, atau topik"
          pertahankan={{
            category: query.category,
            agency: query.agency,
            status: query.status,
            sort: query.sort,
          }}
        />

        <Suspense key={JSON.stringify(query)} fallback={<KerangkaHasil />}>
          <Hasil
            query={query}
            filter={
              <>
                <SaringSeluler
                  className="lg:hidden"
                  dasar="/petisi"
                  pertahankan={{ q: query.q }}
                  nilai={{
                    category: query.category ?? "",
                    agency: query.agency ?? "",
                    status: query.status ?? "",
                    sort: query.sort ?? "newest",
                  }}
                  grup={[
                    { nama: "Kategori", kunci: "category", semua: "Semua", opsi: dariKode(kat) },
                    { nama: "Instansi", kunci: "agency", semua: "Semua instansi", opsi: dariKode(ins) },
                    {
                      nama: "Status",
                      kunci: "status",
                      semua: "Semua",
                      opsi: STATUS_PUBLIK.map((s) => ({ value: s, label: STATUS_PETISI[s] })),
                    },
                    { nama: "Urutkan", kunci: "sort", opsi: URUTAN },
                  ]}
                />
                <div className="hidden gap-2 lg:flex">
                  <PilihFilter
                    label="Kategori"
                    nilai={query.category}
                    opsi={opsi("category", dariKode(kat))}
                    semua="Semua kategori"
                    hrefSemua={href({ category: null })}
                  />
                  <PilihFilter
                    label="Instansi"
                    nilai={query.agency}
                    opsi={opsi("agency", dariKode(ins))}
                    semua="Semua instansi"
                    hrefSemua={href({ agency: null })}
                  />
                  <PilihFilter
                    label="Status"
                    nilai={query.status}
                    opsi={opsi(
                      "status",
                      STATUS_PUBLIK.map((s) => ({ value: s, label: STATUS_PETISI[s] })),
                    )}
                    semua="Semua status"
                    hrefSemua={href({ status: null })}
                  />
                </div>
              </>
            }
            urutan={
              <PilihFilter
                label="Urutkan"
                nilai={query.sort ?? "newest"}
                opsi={URUTAN.map((u) => ({
                  ...u,
                  href: href({ sort: u.value === "newest" ? null : u.value }),
                }))}
                semua={null}
                rataKanan
              />
            }
            hrefHalaman={(h) => href({ page: h > 1 ? String(h) : null })}
            hrefReset={query.q ? `/petisi?q=${encodeURIComponent(query.q)}` : "/petisi"}
          />
        </Suspense>
      </div>
    </div>
  );
}

async function Hasil({
  query,
  filter,
  urutan,
  hrefHalaman,
  hrefReset,
}: {
  query: Query;
  filter: ReactNode;
  urutan: ReactNode;
  hrefHalaman: (h: number) => string;
  hrefReset: string;
}) {
  const halaman = Math.max(1, Math.floor(Number(query.page)) || 1);
  const saring = {
    q: query.q,
    category: query.category,
    agency: query.agency,
    status: query.status,
    sort: query.sort,
  };
  let hasil;
  try {
    const api = await apiServer();
    hasil = unwrap(
      await api.GET("/api/v1/petitions", {
        params: { query: { ...saring, page: halaman, per_page: UKURAN } },
      }),
    );
  } catch (e) {
    return (
      <>
        <BarisFilter filter={filter} urutan={urutan} />
        {e instanceof ApiError && e.kode === "VALIDASI_GAGAL" ? (
          <EmptyState
            judul="Filter tidak dapat dipakai."
            keterangan={e.message}
            aksi={
              <Button href="/petisi" variant="outline">
                Hapus filter
              </Button>
            }
          />
        ) : (
          <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />
        )}
      </>
    );
  }

  const { total } = hasil.meta;
  const mulai = (halaman - 1) * UKURAN + 1;
  const akhir = mulai + hasil.data.length - 1;
  const adaFilter = !!(query.category || query.agency || query.status);

  return (
    <>
      <BarisFilter
        filter={filter}
        urutan={urutan}
        jumlah={
          total === 0 || hasil.data.length === 0 ? (
            "0 petisi ditemukan"
          ) : (
            <>
              <span className="lg:hidden">{formatAngka(total)} petisi</span>
              <span className="hidden lg:inline">
                Menampilkan {formatAngka(mulai)}–{formatAngka(akhir)} dari {formatAngka(total)}
              </span>
            </>
          )
        }
      />
      {hasil.data.length === 0 ? (
        <EmptyState
          judul="Belum ada petisi yang cocok."
          keterangan="Coba kata kunci lain atau hapus filter."
          aksi={
            adaFilter ? (
              <Button href={hrefReset} variant="outline">
                Hapus filter
              </Button>
            ) : (
              <Button href="/buat">Buat petisi</Button>
            )
          }
        />
      ) : (
        <>
          <DaftarHasil awal={hasil.data} total={total} halaman={halaman} ukuran={UKURAN} query={saring} />
          <div className="hidden pt-4 sm:block">
            <Pagination halaman={halaman} total={total} ukuran={UKURAN} href={hrefHalaman} />
          </div>
        </>
      )}
    </>
  );
}

function BarisFilter({
  filter,
  urutan,
  jumlah,
}: {
  filter: ReactNode;
  urutan: ReactNode;
  jumlah?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {filter}
      <div className="flex items-center gap-4">
        <p className="text-body-s text-fg-secondary" aria-live="polite">
          {jumlah}
        </p>
        <div className="hidden lg:block">{urutan}</div>
      </div>
    </div>
  );
}

function KerangkaHasil() {
  return (
    <>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
      <div
        className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
        aria-busy="true"
        aria-label="Memuat petisi"
      >
        {Array.from({ length: 6 }, (_, n) => (
          <div key={n} className="overflow-hidden rounded-lg border border-line bg-white">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="flex flex-col gap-3 p-5">
              <Skeleton className="h-[26px] w-20 rounded-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-1 w-full rounded-full" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
