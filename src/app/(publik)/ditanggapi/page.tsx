import { Suspense } from "react";
import { BarisDaftar, KerangkaBaris } from "@/components/petisi/BarisDaftar";
import { PilihFilter } from "@/components/petisi/cari/PilihFilter";
import { SaringSeluler } from "@/components/petisi/cari/SaringSeluler";
import { Button, EmptyState, GalatMuat, Pagination, StatusTag } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { formatTanggal } from "@/lib/format";
import { SIKAP_TANGGAPAN } from "@/lib/status";
import { satu, ubahQuery } from "@/lib/url";

export const metadata = { title: "Petisi ditanggapi" };

const UKURAN = 12;
type Query = { agency?: string; stance?: string; page?: string };

const SIKAP = Object.entries(SIKAP_TANGGAPAN).map(([value, label]) => ({ value, label }));

/** SCR-G05 Petisi Ditanggapi: urut tanggapan terbaru, filter instansi dan sikap di URL. */
export default async function Page({ searchParams }: PageProps<"/ditanggapi">) {
  const sp = await searchParams;
  const query: Query = {
    agency: satu(sp.agency) || undefined,
    stance: satu(sp.stance) || undefined,
    page: satu(sp.page) || undefined,
  };
  const href = (ubah: Partial<Record<keyof Query, string | null>>) => ubahQuery("/ditanggapi", query, ubah);

  const api = await apiServer();
  const instansi = (await api.GET("/api/v1/agencies").then((r) => r.data?.data ?? [])).map((x) => ({
    value: x.kode,
    label: x.nama,
  }));

  return (
    <div className="kontainer flex flex-col gap-6 pt-8 pb-16 lg:gap-8 lg:pt-16 lg:pb-24">
      <header className="flex flex-col gap-2 lg:gap-3">
        <h1 className="text-m-h1 lg:text-h1">Petisi ditanggapi</h1>
        <p className="text-body-m text-fg-secondary lg:text-body-l">
          <span className="sm:hidden">Jawaban resmi instansi, dari yang terbaru.</span>
          <span className="hidden sm:inline">
            Jawaban resmi instansi atas petisi yang mencapai 10.000 dukungan, diurutkan dari tanggapan
            terbaru.
          </span>
        </p>
      </header>

      <SaringSeluler
        className="lg:hidden"
        dasar="/ditanggapi"
        nilai={{ agency: query.agency ?? "", stance: query.stance ?? "" }}
        grup={[
          { nama: "Instansi", kunci: "agency", semua: "Semua instansi", opsi: instansi },
          { nama: "Sikap", kunci: "stance", semua: "Semua sikap", opsi: SIKAP },
        ]}
      />
      <div className="hidden gap-2 lg:flex">
        <PilihFilter
          label="Instansi"
          nilai={query.agency}
          semua="Semua instansi"
          hrefSemua={href({ agency: null })}
          opsi={instansi.map((o) => ({ ...o, href: href({ agency: o.value }) }))}
        />
        <PilihFilter
          label="Sikap"
          nilai={query.stance}
          semua="Semua sikap"
          hrefSemua={href({ stance: null })}
          opsi={SIKAP.map((o) => ({ ...o, href: href({ stance: o.value }) }))}
        />
      </div>

      <Suspense key={JSON.stringify(query)} fallback={<KerangkaBaris />}>
        <Daftar query={query} hrefHalaman={(h) => href({ page: h > 1 ? String(h) : null })} />
      </Suspense>
    </div>
  );
}

async function Daftar({ query, hrefHalaman }: { query: Query; hrefHalaman: (h: number) => string }) {
  const halaman = Math.max(1, Math.floor(Number(query.page)) || 1);
  let hasil;
  try {
    const api = await apiServer();
    hasil = unwrap(
      await api.GET("/api/v1/petitions/responded", {
        params: { query: { agency: query.agency, stance: query.stance, page: halaman, per_page: UKURAN } },
      }),
    );
  } catch (e) {
    return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
  }

  if (hasil.data.length === 0) {
    const adaFilter = !!(query.agency || query.stance);
    return (
      <EmptyState
        judul={adaFilter ? "Belum ada tanggapan yang cocok." : "Belum ada petisi yang ditanggapi."}
        keterangan={
          adaFilter
            ? "Coba pilih instansi atau sikap lain."
            : "Tanggapan resmi instansi akan tampil di sini begitu terbit."
        }
        aksi={
          adaFilter ? (
            <Button href="/ditanggapi" variant="outline">
              Hapus filter
            </Button>
          ) : (
            <Button href="/petisi" variant="outline">
              Jelajahi petisi
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      <div>
        {hasil.data.map((p) => (
          <BarisDaftar
            key={p.id}
            href={`/petisi/${p.nomor}`}
            gambar={p.gambar_utama}
            judul={p.judul}
            label={
              <>
                <StatusTag status={p.sikap} />
                {p.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
                <span className="text-label-s text-fg-tertiary">
                  Ditanggapi {formatTanggal(p.terbit_pada)}
                </span>
              </>
            }
            tautan={[{ href: `/petisi/${p.nomor}#tanggapan`, label: "Baca tanggapan lengkap" }]}
          >
            <p className="text-body-s text-fg-secondary">{p.instansi.nama}</p>
            {p.ringkasan_tanggapan && (
              <blockquote className="line-clamp-2 text-body-s text-fg sm:line-clamp-3">
                “{p.ringkasan_tanggapan.trim()}”
              </blockquote>
            )}
          </BarisDaftar>
        ))}
      </div>
      <Pagination halaman={halaman} total={hasil.meta.total} ukuran={UKURAN} href={hrefHalaman} />
    </>
  );
}
