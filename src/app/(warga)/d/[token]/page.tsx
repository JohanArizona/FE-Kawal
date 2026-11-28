import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Dukungan Awal (dibuka teman)" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-W14"
      judul="Dukungan Awal (dibuka teman)"
      pemilik="FE 2"
      catatan="GET /api/v1/petitions/drafts/{token}, POST .../initial-supports dengan Idempotency-Key."
    />
  );
}
