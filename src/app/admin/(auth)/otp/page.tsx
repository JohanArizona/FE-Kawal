import { Suspense } from "react";
import { KerangkaForm } from "@/components/akun/Memuat";
import { lanjutAman } from "@/components/akun/sesi";
import { FormOtpStaf } from "@/components/staf/FormOtpStaf";

export const metadata = { title: "Verifikasi OTP Admin" };

/** SCR-A02 · Verifikasi OTP Admin. */
export default async function Page({ searchParams }: PageProps<"/admin/otp">) {
  const { lanjut } = await searchParams;
  const aman = lanjutAman(typeof lanjut === "string" ? lanjut : undefined);
  return (
    <Suspense fallback={<KerangkaForm baris={1} />}>
      <FormOtpStaf dasar="/admin" lanjut={aman?.startsWith("/admin") ? aman : undefined} />
    </Suspense>
  );
}
