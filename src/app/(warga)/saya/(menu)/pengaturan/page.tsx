import { FormPengaturan } from "@/components/akun/FormPengaturan";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Pengaturan Notifikasi" };

/** SCR-W13 · Pengaturan Notifikasi. */
export default async function Page() {
  const api = await apiServer();
  const [pengaturan, dukungan] = await Promise.all([
    api.GET("/api/v1/me/settings").then(unwrap),
    api.GET("/api/v1/me/supports", { params: { query: { limit: 50 } } }).then(unwrap),
  ]);
  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 max-sm:text-m-h1">Pengaturan notifikasi</h1>
        <p className="text-body-m text-fg-secondary">
          Pilih email yang ingin Anda terima.
          <span className="max-sm:hidden"> Notifikasi di dalam aplikasi selalu aktif.</span>
        </p>
      </div>
      <FormPengaturan awal={pengaturan} dukungan={dukungan.data} />
    </>
  );
}
