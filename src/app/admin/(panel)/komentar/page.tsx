import { Tabs } from "@/components/ui/Tabs";
import { IsiAdmin, KepalaHalaman } from "@/components/staf/PanelAdmin";
import { TabelModerasi } from "@/components/staf/TabelModerasi";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Moderasi Komentar" };

const TAB = [
  { value: "reported", label: "Dilaporkan", kunci: "dilaporkan" },
  { value: "auto_hidden", label: "Disembunyikan otomatis", kunci: "disembunyikan_otomatis" },
  { value: "hidden", label: "Disembunyikan", kunci: "disembunyikan" },
  { value: "restored", label: "Dipulihkan", kunci: "dipulihkan" },
] as const;

/** SCR-A10 · Moderasi Komentar. Tab tersimpan di URL (?tab=). */
export default async function Page({ searchParams }: PageProps<"/admin/komentar">) {
  const { tab: q } = await searchParams;
  const tab = TAB.find((t) => t.value === q)?.value ?? "reported";
  const api = await apiServer();
  const res = unwrap(await api.GET("/api/v1/admin/comments", { params: { query: { tab, limit: 20 } } }));
  const jumlah = res.meta.jumlah_tab;

  return (
    <IsiAdmin>
      <KepalaHalaman
        judul="Moderasi komentar"
        deskripsi="Komentar yang dilaporkan warga. Komentar dengan 3 laporan dari warga berbeda disembunyikan otomatis sampai Anda memutuskan."
      />
      <Tabs
        label="Tab moderasi komentar"
        aktif={tab}
        href={(v) => (v === "reported" ? "/admin/komentar" : `/admin/komentar?tab=${v}`)}
        tab={TAB.map((t) => ({ value: t.value, label: t.label, jumlah: jumlah[t.kunci] }))}
      />
      <TabelModerasi key={tab} tab={tab} awal={res.data} kursorAwal={res.meta.kursor_berikut ?? null} />
    </IsiAdmin>
  );
}
