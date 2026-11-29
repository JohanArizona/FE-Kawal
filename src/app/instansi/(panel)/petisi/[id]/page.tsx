import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, ChevronLeft, Clock, Info, RotateCcw, ShieldAlert } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { Button, EmptyState, GalatMuat, StatusTag } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal, formatTanggalPanjang, waktuRelatif } from "@/lib/format";

export const metadata = { title: "Detail petisi" };

type Detail = components["schemas"]["DetailPetisiPetugasDto"];

/** SCR-P05 Detail Petisi untuk Petugas: isi, tenggat, sebaran, riwayat tanggapan, diskusi hanya baca, aksi sesuai status. */
export default async function Page({ params }: PageProps<"/instansi/petisi/[id]">) {
  const { id } = await params;
  let d: Detail;
  try {
    const api = await apiServer();
    d = unwrap(await api.GET("/api/v1/agency/petitions/{id}", { params: { path: { id } } }));
  } catch (e) {
    if (e instanceof ApiError && e.kode === "TIDAK_DITEMUKAN") notFound();
    if (e instanceof ApiError && e.kode === "AKSES_DITOLAK") {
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
        <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />
      </div>
    );
  }

  const menunggu = d.status === "menunggu_tanggapan";
  const bisaTanggapi = ["menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"].includes(d.status);
  const bisaDpr = (d.status === "ditanggapi" && d.dipertimbangkan_dpr) || d.status === "dijadwalkan_dpr";
  const sebaran = [...d.sebaran].sort((a, b) => b.jumlah - a.jumlah).slice(0, 3);
  const terbit = d.riwayat_tanggapan.filter((t) => t.status !== "draf");

  return (
    <div className="kontainer flex flex-col gap-6 pt-6 pb-16 lg:pt-10 lg:pb-24">
      <Link
        href="/instansi"
        className="inline-flex w-fit items-center gap-1.5 text-label-s text-fg hover:underline [&_svg]:size-4 [&_svg]:stroke-[1.75]"
      >
        <ChevronLeft aria-hidden /> Kotak masuk
      </Link>

      <header className="flex flex-col gap-3">
        <p className="flex flex-wrap items-center gap-2.5">
          <StatusTag status={d.status} />
          {d.lewat_tenggat && <StatusTag status="lewat_tenggat" />}
          {d.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
          <span className="text-label-s text-fg-tertiary">No. {d.nomor}</span>
        </p>
        <h1 className="text-m-h1 lg:text-h1">{d.judul}</h1>
      </header>

      {d.permintaan_ulang && (
        <section
          aria-labelledby="judul-minta-ulang"
          className="flex items-start gap-3 rounded-md bg-brand-subtle px-5 py-4 text-brand [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:stroke-[1.75]"
        >
          <RotateCcw aria-hidden />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h2 id="judul-minta-ulang" className="text-label-m">
              Admin meminta tanggapan ulang
            </h2>
            <p className="text-body-m text-fg">{d.permintaan_ulang.alasan}</p>
            <p className="text-body-s">
              Diminta {formatTanggalPanjang(d.permintaan_ulang.diminta_pada)} · tenggat tanggapan ulang{" "}
              {formatTanggalPanjang(d.permintaan_ulang.tenggat, { hari: true, jam: true })}.
            </p>
          </div>
        </section>
      )}

      {menunggu && d.tenggat_tanggapan && (
        <p
          className={cn(
            "flex items-start gap-3 rounded-md px-5 py-4 text-body-m [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
            d.lewat_tenggat ? "bg-brand-subtle text-brand" : "bg-warning-subtle text-warning-strong",
          )}
        >
          {d.lewat_tenggat ? <AlertTriangle aria-hidden /> : <Clock aria-hidden />}
          <span>
            Tenggat tanggapan: {formatTanggalPanjang(d.tenggat_tanggapan, { hari: true, jam: true })}
            {d.sisa_hari !== null && d.sisa_hari !== undefined
              ? d.sisa_hari < 0
                ? ` · lewat ${Math.abs(d.sisa_hari)} hari. Tanggapan tetap wajib diterbitkan.`
                : ` · ${d.sisa_hari} hari lagi. Pengingat dikirim H-7 dan H-1.`
              : "."}
          </span>
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,792px)_384px] lg:justify-between lg:gap-6">
        <article className="flex flex-col gap-6 self-start rounded-lg bg-white p-5 sm:p-8">
          <p className="text-body-l whitespace-pre-line text-fg max-sm:text-body-m">{d.isi}</p>
          {d.gambar.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {d.gambar.map((g, i) => (
                <li key={g + i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g}
                    alt={`Gambar ${i + 1} petisi`}
                    className="h-40 w-60 rounded-md bg-muted object-cover"
                  />
                </li>
              ))}
            </ul>
          )}
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap">
            <Meta label="Kategori" nilai={d.kategori.nama} />
            {d.tanggal_aktif && <Meta label="Tayang" nilai={formatTanggal(d.tanggal_aktif)} />}
            {d.tanggal_ambang && <Meta label="10.000 tercapai" nilai={formatTanggal(d.tanggal_ambang)} />}
            {d.tanggal_tutup && <Meta label="Batas dukungan" nilai={formatTanggal(d.tanggal_tutup)} />}
          </dl>
        </article>

        <aside className="flex flex-col gap-5" aria-label="Ringkasan dan aksi">
          <section className="rounded-lg bg-white p-6" aria-label="Dukungan">
            <p className="flex items-baseline gap-2">
              <span className="text-number-l max-sm:text-m-number">{formatAngka(d.jumlah_dukungan)}</span>
              <span className="text-body-s text-fg-secondary">dukungan</span>
            </p>
            {sebaran.length > 0 && (
              <ul className="mt-4 flex flex-col gap-4">
                {sebaran.map((s) => (
                  <li key={s.kode_provinsi} className="flex flex-col gap-1.5">
                    <span className="flex justify-between text-body-s text-fg">
                      {s.nama_provinsi}
                      <span className="text-label-s">{formatAngka(s.jumlah)}</span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                      <span
                        className="block h-full rounded-full bg-inverse"
                        style={{ width: `${(s.jumlah / Math.max(1, d.jumlah_dukungan)) * 100}%` }}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-lg bg-white p-6" aria-labelledby="judul-riwayat">
            <h2 id="judul-riwayat" className="text-h3">
              Riwayat tanggapan
            </h2>
            {terbit.length === 0 ? (
              <p className="mt-4 flex items-start gap-2.5 rounded-md bg-subtle p-3.5 text-body-s text-fg-secondary [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
                <Info aria-hidden /> Belum ada tanggapan untuk petisi ini.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {terbit.map((t) => (
                  <li key={t.id} className="rounded-md bg-subtle p-3.5">
                    <p className="flex flex-wrap items-center gap-2">
                      {t.sikap && <StatusTag status={t.sikap} />}
                      <span className="text-body-s text-fg-tertiary">
                        {t.status === "digantikan" ? "Digantikan · " : "Terbit "}
                        {formatTanggal(t.terbit_pada ?? t.diubah_pada)}
                      </span>
                    </p>
                    {t.penjelasan && <p className="mt-2 line-clamp-3 text-body-s text-fg">{t.penjelasan}</p>}
                  </li>
                ))}
              </ul>
            )}
            {d.draf_tanggapan && (
              <p className="mt-3 text-body-s text-fg-secondary">
                Draf tersimpan · diubah {waktuRelatif(d.draf_tanggapan.diubah_pada)}
              </p>
            )}
          </section>

          {d.pembahasan_dpr && <TahapDpr dpr={d.pembahasan_dpr} />}

          <section className="rounded-lg bg-white p-6" aria-labelledby="judul-diskusi">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="judul-diskusi" className="text-h3">
                Diskusi warga
              </h2>
              <span className="text-body-s text-fg-tertiary">
                {formatAngka(d.ringkasan_diskusi.jumlah_komentar)} komentar
              </span>
            </div>
            {d.ringkasan_diskusi.komentar_teratas.length > 0 && (
              <ul className="mt-4 flex flex-col gap-3">
                {d.ringkasan_diskusi.komentar_teratas.map((c) => (
                  <li key={c.id} className="rounded-md bg-subtle p-3.5">
                    <p className="text-label-s text-fg">
                      {c.penulis_nama} · {c.penulis_provinsi}
                    </p>
                    {c.isi && <p className="mt-1 text-body-s text-fg-secondary">{c.isi}</p>}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-body-s text-fg-tertiary">
              Hanya baca. Petugas menanggapi lewat tanggapan resmi, bukan komentar.
            </p>
          </section>

          <div className="flex flex-col gap-3">
            {bisaTanggapi && (
              <Button href={`/instansi/petisi/${d.id}/tanggapan`} size="l" block iconRight={<ArrowRight />}>
                {d.draf_tanggapan
                  ? "Lanjutkan draf"
                  : d.permintaan_ulang
                    ? "Tulis tanggapan ulang"
                    : menunggu
                      ? "Tulis tanggapan"
                      : "Perbarui tanggapan"}
              </Button>
            )}
            {bisaDpr ? (
              <Button href={`/instansi/petisi/${d.id}/dpr`} size="l" variant="outline" block>
                {d.status === "dijadwalkan_dpr" ? "Catat hasil DPR" : "Catat tahap DPR"}
              </Button>
            ) : (
              <>
                <Button size="l" variant="outline" block disabled>
                  Catat tahap DPR
                </Button>
                <p className="text-body-s text-fg-tertiary">
                  Aktif untuk petisi Ditanggapi yang mencapai 100.000 dukungan.
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

const STATUS_DPR: Record<string, string> = {
  dijadwalkan: "Dijadwalkan dibahas",
  tidak_dibahas: "Tidak dibahas",
  selesai: "Selesai dibahas",
};

/** Ringkasan tahap DPR yang sudah dicatat (SCR-P08): status, tanggal, alat kelengkapan, catatan, hasil. */
function TahapDpr({ dpr }: { dpr: components["schemas"]["PembahasanDprDto"] }) {
  return (
    <section className="rounded-lg bg-white p-6" aria-labelledby="judul-dpr">
      <h2 id="judul-dpr" className="text-h3">
        Tahap DPR
      </h2>
      <dl className="mt-4 flex flex-col gap-3 text-body-s">
        <BarisDpr label="Status" nilai={STATUS_DPR[dpr.status] ?? dpr.status} />
        {dpr.tanggal_pembahasan && (
          <BarisDpr label="Tanggal" nilai={formatTanggalPanjang(dpr.tanggal_pembahasan, { hari: true })} />
        )}
        {dpr.alat_kelengkapan && <BarisDpr label="Alat kelengkapan" nilai={dpr.alat_kelengkapan} />}
        {dpr.alasan && <BarisDpr label="Alasan" nilai={dpr.alasan} />}
        {dpr.catatan && <BarisDpr label="Catatan" nilai={dpr.catatan} />}
        {dpr.tautan_hasil && (
          <BarisDpr
            label="Hasil"
            nilai={
              <a
                href={dpr.tautan_hasil}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-brand hover:underline"
              >
                {dpr.tautan_hasil}
              </a>
            }
          />
        )}
      </dl>
    </section>
  );
}

function BarisDpr({ label, nilai }: { label: string; nilai: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-fg-tertiary">{label}</dt>
      <dd className="text-fg">{nilai}</dd>
    </div>
  );
}

function Meta({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <dt className="text-body-s text-fg-tertiary">{label}</dt>
      <dd className="text-label-m text-fg">{nilai}</dd>
    </div>
  );
}
