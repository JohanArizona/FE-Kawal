import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Kelola Akun Petugas" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A07"
      judul="Kelola Akun Petugas"
      pemilik="FE 2"
      catatan="GET /api/v1/admin/officers"
    />
  );
}
