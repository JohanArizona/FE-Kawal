import { KartuPolos } from "@/components/layout/KartuStaf";
import { FormLupaSandi } from "@/components/staf/FormLupaSandi";

export const metadata = { title: "Atur ulang kata sandi" };

/** Lupa sandi Petugas. Form bersama staf dari FE 2 dengan dasar /instansi. */
export default function Page() {
  return (
    <KartuPolos>
      <FormLupaSandi dasar="/instansi" />
    </KartuPolos>
  );
}
