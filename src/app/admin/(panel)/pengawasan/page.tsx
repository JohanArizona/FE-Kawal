import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Pengawasan Tanggapan" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A06"
      judul="Pengawasan Tanggapan"
      pemilik="FE 2"
      catatan="GET /api/v1/admin/monitoring"
    />
  );
}
