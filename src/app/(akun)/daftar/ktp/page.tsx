import { Suspense } from "react";
import { FormKtp } from "@/components/akun/FormKtp";
import { KerangkaForm } from "@/components/akun/Memuat";
import { StepperDaftar } from "@/components/akun/StepperDaftar";

export const metadata = { title: "Foto KTP-el" };

/** SCR-W02 · Unggah Foto KTP-el. */
export default function Page() {
  return (
    <>
      <StepperDaftar aktif={2} />
      <Suspense fallback={<KerangkaForm baris={3} />}>
        <FormKtp />
      </Suspense>
    </>
  );
}
