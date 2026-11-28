import { Nav } from "@/components/layout/Nav";
import { wajibPeran } from "@/lib/auth";

/** Panel Petugas instansi. Hanya peran petugas. */
export default async function InstansiLayout({ children }: { children: React.ReactNode }) {
  const profil = await wajibPeran("petugas");
  return (
    <div className="min-h-dvh bg-subtle">
      <Nav profil={profil} />
      <main id="isi">{children}</main>
    </div>
  );
}
