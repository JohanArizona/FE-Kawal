import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StatusTag } from "@/components/ui";
import { teksAlasan } from "@/components/buat/alasan";
import { AksiPemeriksaan } from "@/components/staf/AksiPemeriksaan";
import { IsiAdmin, KepalaHalaman, Panel } from "@/components/staf/PanelAdmin";
import { lamaMenunggu, nomorRingkas } from "@/components/staf/waktu";
import { apiServer } from "@/lib/api/server";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { formatAngka, formatTanggal } from "@/lib/format";
import { STATUS_PETISI } from "@/lib/status";

export const metadata = { title: "Detail Pemeriksaan" };

/** Kebalikan alasan tolak, untuk daftar periksa Admin. */
const ATURAN = [
  "Tidak sama dengan petisi yang sudah ada",
  "Meminta tindakan yang jelas",
  "Wewenang pemerintah pusat",
  "Tidak menyangkut perkara di pengadilan",
  "Tidak menyebut nama pegawai",
  "Bebas SARA, ujaran kebencian, dan fitnah",
  "Tidak memuat hoaks",
];

function ringkasMirip(p: components["schemas"]["PetisiMiripDto"]) {
  const status = (STATUS_PETISI as Record<string, string>)[p.status] ?? p.status;
  if (p.status === "ditolak")
    return `${status} · ${p.alasan_tolak?.[0] ? teksAlasan(p.alasan_tolak[0]) : ""}`;
  if (p.status === "menunggu_pemeriksaan") return status;
  return `${status} · ${formatAngka(p.jumlah_dukungan)} dukungan`;
}

/** SCR-A05 · Detail Pemeriksaan. */
export default async function Page({ params }: PageProps<"/admin/pemeriksaan/[id]">) {
  const { id } = await params;
  const api = await apiServer();
  let p;
  try {
    p = unwrap(await api.GET("/api/v1/admin/reviews/{id}", { params: { path: { id } } }));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const menunggu = p.riwayat.findLast((r) => r.ke === "menunggu_pemeriksaan")?.waktu ?? p.dibuat_pada;

  return (
    <IsiAdmin className="gap-6">
      <div className="flex flex-col gap-4">
        <KepalaHalaman
          judul={p.judul}
          kembali={{ href: "/admin/pemeriksaan", label: "Antrean pemeriksaan" }}
          atas={
            <p className="mb-1.5 flex flex-wrap items-center gap-2 text-body-s text-fg-secondary">
              <StatusTag status={p.status} />
              No. {nomorRingkas(p.nomor)} · dalam antrean {lamaMenunggu(menunggu)}
            </p>
          }
        />
      </div>

      <div className="grid grid-cols-[1fr_384px] items-start gap-6 max-lg:grid-cols-1">
        <Panel className="gap-6">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            {[
              ["Pembuat", `${p.pembuat.nama} · ${p.pembuat.nama_provinsi}`],
              ["Kategori", p.kategori.nama],
              ["Instansi tujuan", p.instansi.nama],
              ["Pendukung awal", `${p.jumlah_pendukung_awal} dari 5`],
              ["Dibuat", formatTanggal(p.dibuat_pada)],
            ].map(([dt, dd]) => (
              <div key={dt} className="flex flex-col gap-1">
                <dt className="text-body-s text-fg-tertiary">{dt}</dt>
                <dd className="text-label-s text-fg">{dd}</dd>
              </div>
            ))}
          </dl>
          <p className="text-body-l whitespace-pre-line text-fg max-sm:text-body-m">{p.isi}</p>
          {p.gambar.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {p.gambar.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- berkas dari /api/v1/files dengan token draf
                <img
                  key={src}
                  src={src}
                  alt={`Gambar pendukung ${i + 1}`}
                  className="h-[140px] w-[200px] rounded-md object-cover max-sm:w-full"
                />
              ))}
            </div>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel judul="Petisi mirip">
            {p.petisi_mirip.length === 0 ? (
              <p className="text-body-s text-fg-secondary">Tidak ada petisi yang mirip.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {p.petisi_mirip.map((m) => (
                  <li key={m.id}>
                    <a
                      href={
                        m.status === "menunggu_pemeriksaan"
                          ? `/admin/pemeriksaan/${m.id}`
                          : `/petisi/${m.nomor}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-col gap-0.5 rounded-md bg-subtle px-3 py-2.5 hover:bg-muted"
                    >
                      <span className="text-label-s text-fg">{m.judul}</span>
                      <span className="text-body-s text-fg-secondary">{ringkasMirip(m)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel judul="Periksa aturan pemuatan">
            <ul className="flex flex-col gap-2.5">
              {ATURAN.map((a) => (
                <li key={a} className="flex items-center gap-2.5 text-body-s text-fg">
                  <CheckCircle2 className="size-4 shrink-0 stroke-[1.75] text-success" aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
          </Panel>

          <AksiPemeriksaan id={p.id} judul={p.judul} petisiMirip={p.petisi_mirip} />
        </div>
      </div>
    </IsiAdmin>
  );
}
