import { KartuStaf } from "@/components/layout/KartuStaf";
import { FormStafSementara } from "@/components/instansi/FormStafSementara";

export const metadata = { title: "Atur ulang kata sandi" };

/** Lupa sandi Petugas. Tampilan sama dengan /admin/lupa-sandi; form dari FE 2 (FormLupaSandi dasar="/instansi"). */
export default function Page() {
  return (
    <KartuStaf
      judul="Atur ulang kata sandi"
      deskripsi="Masukkan email akun petugas. Kami kirim tautan untuk membuat kata sandi baru."
    >
      {/* TODO(FE 2): <FormLupaSandi dasar="/instansi" /> */}
      <FormStafSementara komponen="FormLupaSandi" />
    </KartuStaf>
  );
}
