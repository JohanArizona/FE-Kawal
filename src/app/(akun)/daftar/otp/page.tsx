import { Suspense } from "react";
import { OtpDaftar } from "@/components/akun/HalamanOtp";
import { KerangkaForm } from "@/components/akun/Memuat";
import { StepperDaftar } from "@/components/akun/StepperDaftar";

export const metadata = { title: "Verifikasi OTP" };

/** SCR-W04 · Verifikasi OTP (pendaftaran). */
export default function Page() {
  return (
    <>
      <StepperDaftar aktif={4} />
      <Suspense fallback={<KerangkaForm />}>
        <OtpDaftar />
      </Suspense>
    </>
  );
}
