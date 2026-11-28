import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Petisi yang Saya Dukung" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W11"
      judul="Petisi yang Saya Dukung"
      pemilik="FE 2"
      catatan="GET /api/v1/me/supports"
    />
  );
}
