import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Form Tanggapan" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-P06"
      judul="Form Tanggapan"
      pemilik="FE 1"
      catatan="PUT /api/v1/agency/petitions/{id}/response dengan If-Match"
    />
  );
}
