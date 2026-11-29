import { Compass } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";
import { DaftarDukungan } from "@/components/buat/DaftarDukungan";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Petisi yang Saya Dukung" };

/** SCR-W11 · Petisi yang Saya Dukung. */
export default async function Page() {
  const api = await apiServer();
  const res = unwrap(await api.GET("/api/v1/me/supports", { params: { query: { limit: 20 } } }));
  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 max-sm:text-m-h1">Petisi yang saya dukung</h1>
        <p className="text-body-m text-fg-secondary">
          Petisi yang pernah Anda dukung beserta status terkininya.
        </p>
      </div>
      {res.data.length === 0 ? (
        <div className="rounded-lg bg-white">
          <EmptyState
            ikon={<Compass />}
            judul="Belum ada dukungan"
            keterangan="Jelajahi petisi yang sedang dikawal warga dan dukung yang Anda setujui."
            aksi={<Button href="/petisi">Jelajahi petisi</Button>}
          />
        </div>
      ) : (
        <DaftarDukungan awal={res.data} kursorAwal={res.meta.kursor_berikut ?? null} />
      )}
    </>
  );
}
