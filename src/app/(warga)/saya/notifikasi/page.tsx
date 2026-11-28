import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Notifikasi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W12"
      judul="Notifikasi"
      pemilik="FE 2"
      catatan="GET /api/v1/me/notifications, tandai dibaca lewat POST /api/v1/me/notifications/read"
    />
  );
}
