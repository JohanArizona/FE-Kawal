import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Pendukung Awal" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W09"
      judul="Pendukung Awal"
      pemilik="FE 2"
      catatan="GET /api/v1/me/petitions/{id}, bagikan tautan_draf."
    />
  );
}
