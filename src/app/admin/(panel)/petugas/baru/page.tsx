import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Form Akun Petugas" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-A08"
      judul="Form Akun Petugas"
      pemilik="FE 2"
      catatan="POST /api/v1/admin/officers"
    />
  );
}
