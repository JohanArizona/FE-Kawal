import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Kata Sandi Baru" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A09b"
      judul="Kata Sandi Baru"
      pemilik="FE 2"
      catatan="POST /api/v1/staff/reset-password"
    />
  );
}
