import { FormMasuk } from "@/components/akun/FormMasuk";
import { JudulAkun } from "@/components/akun/KerangkaAkun";
import { lanjutAman } from "@/components/akun/sesi";

export const metadata = { title: "Masuk" };

/** SCR-W05 · Masuk warga. */
export default async function Page({ searchParams }: PageProps<"/masuk">) {
  const { lanjut } = await searchParams;
  return (
    <>
      <JudulAkun
        judul="Masuk ke Kawal"
        deskripsi="Tidak perlu kata sandi. Kami kirim kode masuk ke email Anda."
      />
      <FormMasuk lanjut={lanjutAman(typeof lanjut === "string" ? lanjut : undefined)} />
    </>
  );
}
