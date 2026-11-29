import { Suspense } from "react";
import { KerangkaForm } from "@/components/akun/Memuat";
import { lanjutAman } from "@/components/akun/sesi";
import { KartuPolos } from "@/components/layout/KartuStaf";
import { FormOtpStaf } from "@/components/staf/FormOtpStaf";

export const metadata = { title: "Verifikasi dua langkah" };

/** SCR-P03 Verifikasi OTP Petugas. Form bersama staf dari FE 2 dengan dasar /instansi. */
export default async function Page({ searchParams }: PageProps<"/instansi/otp">) {
  const { lanjut } = await searchParams;
  const aman = lanjutAman(typeof lanjut === "string" ? lanjut : undefined);
  return (
    <KartuPolos>
      <Suspense fallback={<KerangkaForm baris={1} />}>
        <FormOtpStaf dasar="/instansi" lanjut={aman?.startsWith("/instansi") ? aman : undefined} />
      </Suspense>
    </KartuPolos>
  );
}
