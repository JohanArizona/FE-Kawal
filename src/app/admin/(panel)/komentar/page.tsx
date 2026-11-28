import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Moderasi Komentar" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A10"
      judul="Moderasi Komentar"
      pemilik="FE 2"
      catatan="GET /api/v1/admin/comments?tab=reported|auto_hidden|hidden|restored"
    />
  );
}
