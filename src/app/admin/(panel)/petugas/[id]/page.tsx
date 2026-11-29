import { notFound } from "next/navigation";
import { FormPetugas } from "@/components/staf/FormPetugas";
import { muatSemuaPetugas, opsiInstansi } from "@/components/staf/muatPetugas";
import { IsiAdmin, KepalaHalaman, Panel } from "@/components/staf/PanelAdmin";
import { TagStatusAkun } from "@/components/staf/TabelPetugas";

export const metadata = { title: "Ubah Petugas" };

/** SCR-A08 · Form Akun Petugas (ubah). Tidak ada GET per id, jadi data dicari di daftar petugas. */
export default async function Page({ params }: PageProps<"/admin/petugas/[id]">) {
  const [{ id }, semua, instansi] = await Promise.all([params, muatSemuaPetugas(), opsiInstansi()]);
  const petugas = semua.find((p) => p.id === id);
  if (!petugas) notFound();
  return (
    <IsiAdmin className="gap-5">
      <Panel className="w-full max-w-[592px] gap-6 p-10 max-sm:p-6">
        <KepalaHalaman
          judul="Ubah petugas"
          deskripsi={<TagStatusAkun status={petugas.status} />}
          kembali={{ href: "/admin/petugas", label: "Akun petugas" }}
        />
        <FormPetugas instansi={instansi} petugas={petugas} />
      </Panel>
    </IsiAdmin>
  );
}
