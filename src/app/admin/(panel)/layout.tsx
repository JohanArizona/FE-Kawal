import { Nav } from "@/components/layout/Nav";
import { wajibPeran } from "@/lib/auth";

/** Panel Admin. Hanya peran admin. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profil = await wajibPeran("admin");
  return (
    <div className="min-h-dvh bg-subtle">
      <Nav profil={profil} />
      <main id="isi">{children}</main>
    </div>
  );
}
