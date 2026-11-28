import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Hasil Pencarian" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-G02"
      judul="Hasil Pencarian"
      pemilik="FE 1"
      catatan="Ambil data dari GET /api/v1/petitions dengan q, category, agency, status, sort, page."
    />
  );
}
