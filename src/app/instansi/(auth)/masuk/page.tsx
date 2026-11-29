import { lanjutAman } from "@/components/akun/sesi";
import { KartuPolos } from "@/components/layout/KartuStaf";
import { FormMasukStaf } from "@/components/staf/FormMasukStaf";

export const metadata = { title: "Masuk sebagai petugas" };

/** SCR-P02 Masuk Petugas. Form bersama staf dari FE 2 dengan dasar /instansi. */
export default async function Page({ searchParams }: PageProps<"/instansi/masuk">) {
  const { lanjut } = await searchParams;
  const aman = lanjutAman(typeof lanjut === "string" ? lanjut : undefined);
  return (
    <KartuPolos>
      <FormMasukStaf dasar="/instansi" lanjut={aman?.startsWith("/instansi") ? aman : undefined} />
    </KartuPolos>
  );
}
