import { EmptyState, GalatMuat, Skeleton } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { apiServer } from "@/lib/api/server";

type Rapor = components["schemas"]["RaporInstansiDto"];

const angka = (n: number) => n.toLocaleString("id-ID");

/**
 * Kalimat rapor sesuai frame SCR-I03, misalnya
 * "4 petisi wajib dijawab. 3 dijawab tepat waktu, 1 lewat tenggat 9 hari."
 */
export function kalimatRapor(r: Rapor) {
  const bagian: string[] = [`${angka(r.tepat_waktu)} dijawab tepat waktu`];
  if (r.masih_berjalan > 0) bagian.push(`${angka(r.masih_berjalan)} masih berjalan`);
  if (r.lewat_tenggat > 0) {
    const hari = r.rata_hari_terlambat != null ? Math.round(r.rata_hari_terlambat) : 0;
    const telat = hari > 0 ? (r.lewat_tenggat === 1 ? ` ${hari} hari` : ` rata-rata ${hari} hari`) : "";
    bagian.push(`${angka(r.lewat_tenggat)} lewat tenggat${telat}`);
  }
  return `${angka(r.wajib_dijawab)} petisi wajib dijawab. ${bagian.join(", ")}.`;
}

/** Daftar rapor kepatuhan dari GET /api/v1/agencies/report. Instansi tanpa kewajiban tidak ditampilkan. */
export async function RaporInstansi() {
  let data: Rapor[];
  try {
    const api = await apiServer();
    data = unwrap(await api.GET("/api/v1/agencies/report")).data;
  } catch (e) {
    return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} className="mb-6" />;
  }

  const wajib = data
    .filter((r) => r.wajib_dijawab > 0)
    .sort(
      (a, b) => b.wajib_dijawab - a.wajib_dijawab || a.instansi.nama.localeCompare(b.instansi.nama, "id"),
    );

  if (wajib.length === 0) {
    return (
      <div className="border-b border-line pb-6">
        <EmptyState
          judul="Belum ada instansi yang wajib menjawab."
          keterangan="Rapor muncul setelah ada petisi yang mencapai 10.000 dukungan."
        />
      </div>
    );
  }

  return wajib.map((r) => (
    <section key={r.instansi.kode} className="border-b border-line py-5 first:pt-0 lg:py-6 lg:first:pt-0">
      <h2 className="text-h3 max-sm:text-h4">{r.instansi.nama}</h2>
      <p className="mt-2 text-body-m text-fg">{kalimatRapor(r)}</p>
    </section>
  ));
}

export function KerangkaRapor() {
  return (
    <div aria-busy="true" aria-label="Memuat rapor instansi">
      {[0, 1, 2, 3].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-3 border-b border-line py-5 first:pt-0 lg:py-6 lg:first:pt-0"
        >
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}
