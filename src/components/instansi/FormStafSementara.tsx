import Link from "next/link";
import { Info } from "lucide-react";

/**
 * Placeholder kecil untuk form staf milik FE 2 (src/components/staf/*) di halaman Petugas.
 *
 * TODO(FE 2): ganti dengan komponen berikut, prop `dasar="/instansi"`:
 *  - /instansi/masuk      -> <FormMasukStaf dasar="/instansi" />   (SCR-P02)
 *  - /instansi/otp        -> <FormOtpStaf dasar="/instansi" />     (SCR-P03)
 *  - /instansi/lupa-sandi -> <FormLupaSandi dasar="/instansi" />
 * Email disimpan di sessionStorage antara masuk dan OTP; sesudah OTP benar
 * router.replace("/instansi") lalu router.refresh().
 */
export function FormStafSementara({ komponen }: { komponen: string }) {
  const mock = process.env.API_MOCK === "1";
  return (
    <div className="flex flex-col gap-4">
      <p
        data-todo={`FE 2: ${komponen}`}
        className="flex items-start gap-3 rounded-md bg-subtle p-4 text-body-s text-fg-secondary [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"
      >
        <Info aria-hidden />
        Formulir ini sedang disiapkan.
      </p>
      {mock && (
        <Link href="/dev/peran" className="text-label-s text-brand hover:underline">
          Mode mock: masuk sebagai petugas lewat Pilih peran
        </Link>
      )}
      <p className="text-body-s text-fg-tertiary">
        Belum punya akun? Akun petugas dibuat oleh Admin Kawal dan diaktifkan dari email undangan.
      </p>
    </div>
  );
}
