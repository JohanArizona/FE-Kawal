import { FilePlus2 } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";
import { Tabs } from "@/components/ui/Tabs";
import { KartuPetisiSaya } from "@/components/buat/KartuPetisiSaya";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

export const metadata = { title: "Petisi Saya" };

type PetisiSaya = components["schemas"]["PetisiSayaDto"];

/** API tidak punya parameter tab, jadi tab disaring dari status. "Aktif" = semua status yang sudah tayang. */
const TAB: { value: string; label: string; cocok: (p: PetisiSaya) => boolean }[] = [
  { value: "semua", label: "Semua", cocok: () => true },
  { value: "draf", label: "Draf", cocok: (p) => p.status === "draf" },
  { value: "menunggu", label: "Menunggu Pemeriksaan", cocok: (p) => p.status === "menunggu_pemeriksaan" },
  {
    value: "aktif",
    label: "Aktif",
    cocok: (p) => !["draf", "menunggu_pemeriksaan", "ditolak"].includes(p.status),
  },
  { value: "ditolak", label: "Ditolak", cocok: (p) => p.status === "ditolak" },
];

/** SCR-W10 · Petisi Saya. Semua halaman kursor dimuat di server supaya jumlah per tab akurat. */
export default async function Page({ searchParams }: PageProps<"/saya/petisi">) {
  const { tab: q } = await searchParams;
  const aktif = TAB.find((t) => t.value === q)?.value ?? "semua";
  const api = await apiServer();

  const semua: PetisiSaya[] = [];
  let after: string | undefined;
  for (let i = 0; i < 10; i++) {
    const res = unwrap(await api.GET("/api/v1/me/petitions", { params: { query: { after, limit: 50 } } }));
    semua.push(...res.data);
    if (!res.meta.kursor_berikut) break;
    after = res.meta.kursor_berikut;
  }
  const tampil = semua.filter(TAB.find((t) => t.value === aktif)!.cocok);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-h1 max-sm:text-m-h1">Petisi saya</h1>
          <p className="text-body-m text-fg-secondary">
            Pantau petisi yang Anda buat. Maksimal 3 petisi berstatus Draf atau Menunggu Pemeriksaan.
          </p>
        </div>
        {semua.length > 0 && <Button href="/buat">Buat petisi</Button>}
      </div>

      {semua.length === 0 ? (
        <div className="rounded-lg bg-white">
          <EmptyState
            ikon={<FilePlus2 />}
            judul="Belum ada petisi"
            keterangan="Anda belum membuat petisi. Sampaikan aspirasi Anda sekarang."
            aksi={<Button href="/buat">Buat petisi</Button>}
          />
        </div>
      ) : (
        <>
          <Tabs
            label="Saring petisi menurut status"
            aktif={aktif}
            href={(v) => (v === "semua" ? "/saya/petisi" : `/saya/petisi?tab=${v}`)}
            tab={TAB.map((t) => ({ value: t.value, label: t.label, jumlah: semua.filter(t.cocok).length }))}
          />
          {tampil.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-center text-body-m text-fg-secondary">
              Tidak ada petisi di tab ini.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {tampil.map((p) => (
                <li key={p.id}>
                  <KartuPetisiSaya petisi={p} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
