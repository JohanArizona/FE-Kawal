import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Verifikasi OTP Petugas" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-P03"
      judul="Verifikasi OTP Petugas"
      pemilik="FE 1"
      catatan="POST /api/v1/staff/otp. Di mode mock kodenya 123456."
    />
  );
}
