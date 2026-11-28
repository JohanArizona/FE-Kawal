import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Detail Pemeriksaan" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A05"
      judul="Detail Pemeriksaan"
      pemilik="FE 2"
      catatan="GET /api/v1/admin/reviews/{id}, approve dan reject wajib Idempotency-Key."
    />
  );
}
