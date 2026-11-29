import { Suspense } from "react";
import { FormSwafoto } from "@/components/akun/FormSwafoto";
import { KerangkaForm } from "@/components/akun/Memuat";
import { StepperDaftar } from "@/components/akun/StepperDaftar";

export const metadata = { title: "Verifikasi wajah" };

/** SCR-W03 · Swafoto dan Verifikasi Wajah. */
export default function Page() {
  return (
    <>
      <StepperDaftar aktif={3} />
      <Suspense fallback={<KerangkaForm baris={3} />}>
        <FormSwafoto />
      </Suspense>
    </>
  );
}
