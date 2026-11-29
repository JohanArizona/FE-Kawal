import { KartuPolos } from "@/components/layout/KartuStaf";
import { FormSandiBaru } from "@/components/staf/FormSandiBaru";

export const metadata = { title: "Kata sandi baru" };

/** Kata sandi baru Petugas, dibuka dari tautan email lupa sandi (?token=). Form bersama staf dari FE 2. */
export default async function Page({ searchParams }: PageProps<"/instansi/atur-sandi">) {
  const { token } = await searchParams;
  return (
    <KartuPolos>
      <FormSandiBaru dasar="/instansi" token={typeof token === "string" ? token : undefined} />
    </KartuPolos>
  );
}
