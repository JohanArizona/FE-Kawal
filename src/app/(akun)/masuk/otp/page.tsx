import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Verifikasi OTP" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W04"
      judul="Verifikasi OTP"
      pemilik="FE 2"
      catatan="POST /api/v1/auth/otp/verify dengan tujuan masuk_warga. Di mode mock kodenya 123456."
    />
  );
}
