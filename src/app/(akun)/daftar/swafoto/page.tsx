import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Swafoto dan Verifikasi Wajah" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W03"
      judul="Swafoto dan Verifikasi Wajah"
      pemilik="FE 2"
      catatan="POST /api/v1/auth/register/{id}/selfie"
    />
  );
}
