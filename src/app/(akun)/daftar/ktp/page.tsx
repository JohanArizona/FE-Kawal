import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Unggah Foto KTP" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W02"
      judul="Unggah Foto KTP"
      pemilik="FE 2"
      catatan="OCR dan deskriptor wajah di peramban, lalu POST /api/v1/auth/register/{id}/id-card"
    />
  );
}
