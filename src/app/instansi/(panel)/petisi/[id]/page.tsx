import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Detail Petisi (Petugas)" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-P05"
      judul="Detail Petisi (Petugas)"
      pemilik="FE 1"
      catatan="GET /api/v1/agency/petitions/{id}"
    />
  );
}
