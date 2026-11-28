import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Verifikasi OTP Admin" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A02"
      judul="Verifikasi OTP Admin"
      pemilik="FE 2"
      catatan="POST /api/v1/staff/otp. Di mode mock kodenya 123456."
    />
  );
}
