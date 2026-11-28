import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Antrean Pemeriksaan" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A04"
      judul="Antrean Pemeriksaan"
      pemilik="FE 2"
      catatan="GET /api/v1/admin/reviews"
    />
  );
}
