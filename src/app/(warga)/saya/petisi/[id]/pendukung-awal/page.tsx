import { notFound, redirect } from "next/navigation";
import { PendukungAwal } from "@/components/buat/PendukungAwal";
import { tokenDariTautan } from "@/components/buat/SegmenPendukung";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";
import { getProfil } from "@/lib/auth";
import { sisaHari } from "@/lib/format";

export const metadata = { title: "Pendukung Awal" };

/**
 * SCR-W09 · Pendukung Awal.
 * Tidak ada GET detail per id, jadi petisi dicari di GET /me/petitions (kursor) lalu batas waktunya
 * dibaca dari ringkasan draf GET /petitions/drafts/{token}.
 */
export default async function Page({ params }: PageProps<"/saya/petisi/[id]/pendukung-awal">) {
  const [{ id }, profil, api] = await Promise.all([params, getProfil(), apiServer()]);

  let petisi;
  let after: string | undefined;
  for (let halaman = 0; halaman < 10 && !petisi; halaman++) {
    const res = unwrap(await api.GET("/api/v1/me/petitions", { params: { query: { after, limit: 50 } } }));
    petisi = res.data.find((p) => p.id === id);
    if (!res.meta.kursor_berikut) break;
    after = res.meta.kursor_berikut;
  }
  if (!petisi) notFound();
  if (petisi.status === "ditolak") redirect("/saya/petisi");
  if (!["draf", "menunggu_pemeriksaan"].includes(petisi.status)) redirect(`/petisi/${petisi.nomor}`);

  const token = tokenDariTautan(petisi.tautan_draf);
  const ringkas = token
    ? await api.GET("/api/v1/petitions/drafts/{token}", { params: { path: { token } } })
    : null;

  return (
    // Frame W09: satu kolom di tengah tanpa menu samping /saya (halaman ini di luar grup (menu)).
    <div className="bg-subtle">
      <div className="kontainer flex justify-center pt-10 pb-24 max-sm:pt-6 max-sm:pb-12">
        <div className="w-full max-w-[592px]">
          <PendukungAwal
            petisi={petisi}
            namaPembuat={profil?.nama ?? "Anda"}
            sisaHari={sisaHari(ringkas?.data?.kedaluwarsa_pada)}
          />
        </div>
      </div>
    </div>
  );
}
