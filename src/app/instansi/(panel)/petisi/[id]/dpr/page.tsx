import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Form Tahap DPR" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-P08"
      judul="Form Tahap DPR"
      pemilik="FE 1"
      catatan="POST /api/v1/agency/petitions/{id}/dpr"
    />
  );
}
