import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Atur Ulang Kata Sandi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A09"
      judul="Atur Ulang Kata Sandi"
      pemilik="FE 2"
      catatan="POST /api/v1/staff/forgot-password"
    />
  );
}
