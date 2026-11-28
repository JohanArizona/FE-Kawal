import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Petisi Ditolak" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-G06"
      judul="Petisi Ditolak"
      pemilik="FE 1"
      catatan="GET /api/v1/petitions/rejected"
    />
  );
}
