import { DaftarNotifikasi } from "@/components/akun/DaftarNotifikasi";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Notifikasi" };

const waktuRender = () => Date.now();

/** SCR-W12 · Notifikasi. */
export default async function Page() {
  const api = await apiServer();
  const res = unwrap(await api.GET("/api/v1/me/notifications", { params: { query: { limit: 20 } } }));
  return (
    <DaftarNotifikasi
      awal={res.data}
      kursorAwal={res.meta.kursor_berikut ?? null}
      belumDibaca={res.meta.belum_dibaca}
      sekarang={waktuRender()}
    />
  );
}
