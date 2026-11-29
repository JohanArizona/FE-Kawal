import { FormPetugas } from "@/components/staf/FormPetugas";
import { opsiInstansi } from "@/components/staf/muatPetugas";
import { IsiAdmin, KepalaHalaman, Panel } from "@/components/staf/PanelAdmin";

export const metadata = { title: "Tambah Petugas" };

/** SCR-A08 · Form Akun Petugas (tambah). */
export default async function Page() {
  const instansi = await opsiInstansi();
  return (
    <IsiAdmin className="gap-5">
      <Panel className="w-full max-w-[592px] gap-6 p-10 max-sm:p-6">
        <KepalaHalaman
          judul="Tambah petugas"
          deskripsi="Petugas menerima email undangan untuk mengaktifkan akun dan membuat kata sandi."
          kembali={{ href: "/admin/petugas", label: "Akun petugas" }}
        />
        <FormPetugas instansi={instansi} />
      </Panel>
    </IsiAdmin>
  );
}
