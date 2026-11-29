import { Suspense } from "react";
import { OtpMasuk } from "@/components/akun/HalamanOtp";
import { KerangkaForm } from "@/components/akun/Memuat";
import { lanjutAman } from "@/components/akun/sesi";

export const metadata = { title: "Kode masuk" };

/** SCR-W05 · Masuk, langkah kode OTP. */
export default async function Page({ searchParams }: PageProps<"/masuk/otp">) {
  const { lanjut } = await searchParams;
  return (
    <Suspense fallback={<KerangkaForm />}>
      <OtpMasuk lanjut={lanjutAman(typeof lanjut === "string" ? lanjut : undefined)} />
    </Suspense>
  );
}
