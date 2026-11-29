import { Button } from "@/components/ui";
import { muatSemuaPetugas } from "@/components/staf/muatPetugas";
import { IsiAdmin, KepalaHalaman } from "@/components/staf/PanelAdmin";
import { TabelPetugas } from "@/components/staf/TabelPetugas";

export const metadata = { title: "Akun Petugas" };

/** SCR-A07 · Kelola Akun Petugas. */
export default async function Page() {
  const petugas = await muatSemuaPetugas();
  return (
    <IsiAdmin>
      <KepalaHalaman
        judul="Akun petugas"
        deskripsi="Petugas menjawab petisi atas nama instansinya. Undangan aktivasi berlaku 72 jam."
        aksi={<Button href="/admin/petugas/baru">Tambah petugas</Button>}
      />
      <TabelPetugas awal={petugas} />
    </IsiAdmin>
  );
}
