import { Suspense } from "react";
import { IsiAdmin, KepalaHalaman } from "@/components/staf/PanelAdmin";
import { SaringUrl } from "@/components/staf/SaringUrl";
import { TabelPengawasan } from "@/components/staf/TabelPengawasan";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Pengawasan Tanggapan" };

const STATUS = [
  { value: "menunggu_tanggapan", label: "Menunggu tanggapan" },
  { value: "lewat_tenggat", label: "Lewat tenggat" },
  { value: "ditanggapi", label: "Ditanggapi" },
] as const;

/** SCR-A06 · Pengawasan Tanggapan. Saring instansi dan status disimpan di URL. */
export default async function Page({ searchParams }: PageProps<"/admin/pengawasan">) {
  const q = await searchParams;
  const agency = typeof q.agency === "string" && q.agency ? q.agency : undefined;
  const status = STATUS.find((s) => s.value === q.status)?.value;
  const api = await apiServer();
  const [res, daftarInstansi] = await Promise.all([
    api.GET("/api/v1/admin/monitoring", { params: { query: { agency, status, limit: 20 } } }).then(unwrap),
    api.GET("/api/v1/agencies").then(unwrap),
  ]);
  const instansi = daftarInstansi.data.map((i) => ({ value: i.kode, label: i.nama }));

  return (
    <IsiAdmin>
      <KepalaHalaman
        judul="Pengawasan tanggapan"
        deskripsi="Pantau tenggat instansi. Alihkan hanya sekali per petisi, minta ulang hanya untuk petisi yang sudah ditanggapi."
      />
      <Suspense>
        <SaringUrl
          grup={[
            { kunci: "agency", label: "Instansi", semua: "Semua instansi", opsi: instansi },
            { kunci: "status", label: "Status", semua: "Status: Semua", opsi: [...STATUS] },
          ]}
        />
      </Suspense>
      <TabelPengawasan
        key={`${agency ?? ""}-${status ?? ""}`}
        awal={res.data}
        kursorAwal={res.meta.kursor_berikut ?? null}
        query={{ agency, status }}
        instansi={instansi}
      />
    </IsiAdmin>
  );
}
