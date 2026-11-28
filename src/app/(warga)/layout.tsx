import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { wajibPeran } from "@/lib/auth";

/** Area khusus warga yang sudah masuk. Selain warga diarahkan ke halaman Masuk atau Beranda. */
export default async function WargaLayout({ children }: { children: React.ReactNode }) {
  const profil = await wajibPeran("warga");
  return (
    <>
      <Nav profil={profil} />
      <main id="isi">{children}</main>
      <Footer />
    </>
  );
}
