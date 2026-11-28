import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Petisi Saya" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W10"
      judul="Petisi Saya"
      pemilik="FE 2"
      catatan="GET /api/v1/me/petitions, tab lewat ?tab="
    />
  );
}
