import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { getProfil } from "@/lib/auth";

/** Halaman publik: bisa dibuka Guest maupun Warga. Nav menyesuaikan status masuk. */
export default async function PublikLayout({ children }: { children: React.ReactNode }) {
  const profil = await getProfil();
  return (
    <>
      <Nav profil={profil} />
      <main id="isi">{children}</main>
      <Footer />
    </>
  );
}
