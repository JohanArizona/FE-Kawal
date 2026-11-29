import { AntreanPemeriksaan } from "@/components/staf/AntreanPemeriksaan";
import { IsiAdmin, KepalaHalaman } from "@/components/staf/PanelAdmin";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";
import { formatAngka } from "@/lib/format";

export const metadata = { title: "Antrean Pemeriksaan" };

/** SCR-A04 · Antrean Pemeriksaan. */
export default async function Page() {
  const api = await apiServer();
  const [antrean, dasbor] = await Promise.all([
    api.GET("/api/v1/admin/reviews", { params: { query: { limit: 20 } } }).then(unwrap),
    api.GET("/api/v1/admin/dashboard").then(unwrap),
  ]);
  return (
    <IsiAdmin>
      <KepalaHalaman
        judul="Antrean pemeriksaan"
        deskripsi={`${formatAngka(dasbor.antrean_pemeriksaan)} petisi menunggu · diurutkan dari antrean terlama`}
      />
      <AntreanPemeriksaan awal={antrean.data} kursorAwal={antrean.meta.kursor_berikut ?? null} />
    </IsiAdmin>
  );
}
