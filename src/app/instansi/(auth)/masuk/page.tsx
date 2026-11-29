import { KartuStaf } from "@/components/layout/KartuStaf";
import { FormStafSementara } from "@/components/instansi/FormStafSementara";

export const metadata = { title: "Masuk sebagai petugas" };

/** SCR-P02 Masuk Petugas. Form dari FE 2 (FormMasukStaf dasar="/instansi"). */
export default function Page() {
  return (
    <KartuStaf
      judul="Masuk sebagai petugas"
      deskripsi="Gunakan akun yang diaktifkan dari email undangan Admin."
    >
      {/* TODO(FE 2): <FormMasukStaf dasar="/instansi" /> */}
      <FormStafSementara komponen="FormMasukStaf" />
    </KartuStaf>
  );
}
