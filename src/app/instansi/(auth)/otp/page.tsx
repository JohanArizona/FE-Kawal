import { KartuStaf } from "@/components/layout/KartuStaf";
import { FormStafSementara } from "@/components/instansi/FormStafSementara";

export const metadata = { title: "Verifikasi dua langkah" };

/** SCR-P03 Verifikasi OTP Petugas. Form dari FE 2 (FormOtpStaf dasar="/instansi"). */
export default function Page() {
  return (
    <KartuStaf judul="Verifikasi dua langkah" deskripsi="Masukkan 6 digit kode yang dikirim ke email Anda.">
      {/* TODO(FE 2): <FormOtpStaf dasar="/instansi" /> */}
      <FormStafSementara komponen="FormOtpStaf" />
    </KartuStaf>
  );
}
