import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Masuk" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W05"
      judul="Masuk"
      pemilik="FE 2"
      catatan="POST /api/v1/auth/otp/send dengan tujuan masuk_warga."
    />
  );
}
