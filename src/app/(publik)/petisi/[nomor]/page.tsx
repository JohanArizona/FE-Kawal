import { Placeholder } from "@/components/layout/Placeholder";

export const metadata = { title: "Detail Petisi" };

export default function Page() {
  return (
    <Placeholder
      kode="SCR-G03 / W06 / W06b / G07"
      judul="Detail Petisi"
      pemilik="FE 1"
      catatan="Satu rute untuk semua keadaan. Pilih tampilan dari status petisi dan dukungan_saya di GET /api/v1/petitions/{number}. Tombol Dukung memanggil alur dukung milik FE 2 (MOD-01, MOD-02)."
    />
  );
}
