import { JudulAkun } from "@/components/akun/KerangkaAkun";
import { FormDaftar } from "@/components/akun/FormDaftar";
import { StepperDaftar } from "@/components/akun/StepperDaftar";
import { lanjutAman } from "@/components/akun/sesi";

export const metadata = { title: "Daftar" };

/** SCR-W01 · Daftar (Data Diri). */
export default async function Page({ searchParams }: PageProps<"/daftar">) {
  const { lanjut } = await searchParams;
  return (
    <>
      <StepperDaftar aktif={1} />
      <JudulAkun
        judul="Buat akun warga"
        deskripsi="Langkah 1 dari 4. Isi data sesuai KTP-el."
        deskripsiSeluler="Isi data sesuai KTP-el. Satu NIK hanya untuk satu akun."
      />
      <FormDaftar lanjut={lanjutAman(typeof lanjut === "string" ? lanjut : undefined)} />
    </>
  );
}
