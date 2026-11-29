import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowUpRight, Clock, Flag, Inbox, Landmark } from "lucide-react";
import { buttonClass, EmptyState, StatusTag } from "@/components/ui";
import { IsiAdmin, KepalaHalaman, Panel } from "@/components/staf/PanelAdmin";
import { hariIniPanjang, hariSejak, jamSekarang, lamaMenunggu, nomorRingkas } from "@/components/staf/waktu";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal } from "@/lib/format";

export const metadata = { title: "Dasbor Admin" };

function KartuAngka({
  href,
  ikon,
  angka,
  judul,
  keterangan,
  bahaya,
}: {
  href: string;
  ikon: ReactNode;
  angka: number;
  judul: string;
  keterangan: string;
  bahaya?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-4 rounded-lg bg-white p-6 transition-shadow hover:shadow-float max-sm:p-5"
    >
      <span className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-md [&_svg]:size-5 [&_svg]:stroke-[1.75]",
            bahaya ? "bg-brand-subtle text-brand" : "bg-subtle text-fg",
          )}
        >
          {ikon}
        </span>
        <ArrowUpRight
          className="size-[18px] stroke-[1.75] text-fg-tertiary transition-colors group-hover:text-fg"
          aria-hidden
        />
      </span>
      <span className={cn("text-number-l", bahaya ? "text-brand" : "text-fg")}>{formatAngka(angka)}</span>
      <span className="flex flex-col gap-0.5">
        <span className="text-label-m text-fg">{judul}</span>
        <span className="text-body-s text-fg-secondary">{keterangan}</span>
      </span>
    </Link>
  );
}

/** SCR-A03 · Dasbor Admin. */
export default async function Page() {
  const api = await apiServer();
  const [dasbor, antrean, lewat, menunggu, moderasi] = await Promise.all([
    api.GET("/api/v1/admin/dashboard").then(unwrap),
    api.GET("/api/v1/admin/reviews", { params: { query: { limit: 50 } } }).then(unwrap),
    api
      .GET("/api/v1/admin/monitoring", { params: { query: { status: "lewat_tenggat", limit: 5 } } })
      .then(unwrap),
    api
      .GET("/api/v1/admin/monitoring", { params: { query: { status: "menunggu_tanggapan", limit: 1 } } })
      .then(unwrap),
    api.GET("/api/v1/admin/comments", { params: { query: { tab: "auto_hidden", limit: 1 } } }).then(unwrap),
  ]);

  const terlama = antrean.data.slice(0, 5);
  const lebihTigaHari = antrean.data.filter((p) => hariSejak(p.waktu_menunggu) > 3).length;
  const tenggatTerdekat = menunggu.data[0]?.tenggat_tanggapan;
  const otomatis = moderasi.meta.jumlah_tab.disembunyikan_otomatis;

  return (
    <IsiAdmin>
      <KepalaHalaman
        judul="Dasbor"
        deskripsi={`${hariIniPanjang()} · data diperbarui pukul ${jamSekarang()} WIB`}
      />

      <div className="grid grid-cols-4 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-3">
        <KartuAngka
          href="/admin/pemeriksaan"
          ikon={<Inbox aria-hidden />}
          angka={dasbor.antrean_pemeriksaan}
          judul="Antrean pemeriksaan"
          keterangan={
            lebihTigaHari > 0
              ? `${lebihTigaHari} petisi menunggu lebih dari 3 hari`
              : "Semua masih di bawah 3 hari"
          }
        />
        <KartuAngka
          href="/admin/pengawasan?status=menunggu_tanggapan"
          ikon={<Clock aria-hidden />}
          angka={dasbor.menunggu_tanggapan}
          judul="Menunggu tanggapan"
          keterangan={
            tenggatTerdekat
              ? `Tenggat terdekat ${formatTanggal(tenggatTerdekat)}`
              : "Tidak ada tenggat berjalan"
          }
        />
        <KartuAngka
          href="/admin/pengawasan?status=lewat_tenggat"
          ikon={<AlertTriangle aria-hidden />}
          angka={dasbor.lewat_tenggat}
          judul="Lewat tenggat"
          keterangan="Instansi belum menanggapi"
          bahaya={dasbor.lewat_tenggat > 0}
        />
        <KartuAngka
          href="/admin/pengawasan?status=ditanggapi"
          ikon={<Landmark aria-hidden />}
          angka={dasbor.menunggu_tahap_dpr}
          judul="Menunggu tahap DPR"
          keterangan="Mencapai 100.000 dukungan"
        />
      </div>

      {dasbor.komentar_dilaporkan > 0 && (
        <section className="flex items-center gap-4 rounded-lg bg-white px-6 py-[18px] max-sm:flex-col max-sm:items-start max-sm:p-5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-warning-subtle text-warning">
            <Flag className="size-5 stroke-[1.75]" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-label-m text-fg">
              {formatAngka(dasbor.komentar_dilaporkan)} komentar dilaporkan warga
            </p>
            {otomatis > 0 && (
              <p className="text-body-s text-fg-secondary">
                {formatAngka(otomatis)} di antaranya disembunyikan otomatis setelah 3 laporan dan menunggu
                keputusan Anda.
              </p>
            )}
          </div>
          <Link href="/admin/komentar" className={buttonClass({ variant: "outline" })}>
            Tinjau komentar
          </Link>
        </section>
      )}

      <div className="grid grid-cols-2 items-start gap-6 max-lg:grid-cols-1">
        <Panel
          judul={`${terlama.length} petisi antrean terlama`}
          tautan={{ href: "/admin/pemeriksaan", label: "Lihat semua" }}
        >
          {terlama.length === 0 ? (
            <EmptyState judul="Antrean kosong" keterangan="Tidak ada petisi yang menunggu pemeriksaan." />
          ) : (
            <ul>
              {terlama.map((p) => (
                <li key={p.id} className="border-b border-line last:border-0">
                  <Link
                    href={`/admin/pemeriksaan/${p.id}`}
                    className="flex items-center gap-4 py-3 hover:bg-subtle"
                  >
                    <span className="shrink-0 text-body-s text-fg-tertiary">{nomorRingkas(p.nomor)}</span>
                    <span className="min-w-0 flex-1 truncate text-label-s text-fg">{p.judul}</span>
                    <span
                      className={cn(
                        "shrink-0 text-label-s",
                        hariSejak(p.waktu_menunggu) >= 5 ? "text-brand" : "text-fg-secondary",
                      )}
                    >
                      {lamaMenunggu(p.waktu_menunggu)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          judul="Petisi lewat tenggat"
          tautan={{ href: "/admin/pengawasan", label: "Pengawasan tanggapan" }}
        >
          {lewat.data.length === 0 ? (
            <EmptyState
              judul="Tidak ada yang lewat tenggat"
              keterangan="Semua instansi menanggapi tepat waktu."
            />
          ) : (
            <ul>
              {lewat.data.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-4 border-b border-line py-3 last:border-0 max-sm:flex-wrap"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-label-s text-fg">{p.judul}</span>
                    <span className="text-body-s text-fg-secondary">{p.instansi.nama}</span>
                  </span>
                  <StatusTag status="lewat_tenggat" className="shrink-0" />
                  {p.sisa_hari !== null && p.sisa_hari !== undefined && (
                    <span className="shrink-0 text-label-s text-brand">
                      Lewat {Math.abs(p.sisa_hari)} hari
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </IsiAdmin>
  );
}
