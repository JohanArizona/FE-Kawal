import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Kotak Masuk Instansi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-P04"
      judul="Kotak Masuk Instansi"
      pemilik="FE 1"
      catatan="GET /api/v1/agency/inbox"
    />
  );
}
