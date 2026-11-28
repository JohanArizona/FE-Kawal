import { KerangkaAkun } from "@/components/akun/KerangkaAkun";

export default function MasukLayout({ children }: { children: React.ReactNode }) {
  return (
    <KerangkaAkun
      judul="Selamat datang kembali."
      deskripsi="Masuk untuk mendukung petisi, membuat petisi baru, dan menerima kabar dari instansi."
    >
      {children}
    </KerangkaAkun>
  );
}
