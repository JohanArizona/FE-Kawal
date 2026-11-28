import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Petisi Ditanggapi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-G05"
      judul="Petisi Ditanggapi"
      pemilik="FE 1"
      catatan="GET /api/v1/petitions/responded"
    />
  );
}
