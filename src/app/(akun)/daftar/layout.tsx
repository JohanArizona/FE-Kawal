import { KerangkaAkun } from "@/components/akun/KerangkaAkun";

export default function DaftarLayout({ children }: { children: React.ReactNode }) {
  return (
    <KerangkaAkun
      judul="Satu akun, satu suara."
      deskripsi="Verifikasi identitas dengan KTP-el agar setiap dukungan berasal dari warga yang nyata. Satu NIK hanya untuk satu akun."
    >
      {children}
    </KerangkaAkun>
  );
}
