import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Form Buat Petisi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W08"
      judul="Form Buat Petisi"
      pemilik="FE 2"
      catatan="POST /api/v1/petitions (multipart). Cek petisi mirip lewat GET /api/v1/petitions/similar."
    />
  );
}
