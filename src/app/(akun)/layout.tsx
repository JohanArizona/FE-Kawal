import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { getProfil } from "@/lib/auth";

/** Daftar dan Masuk warga. Pengguna yang sudah masuk langsung diarahkan ke Beranda. */
export default async function AkunLayout({ children }: { children: React.ReactNode }) {
  if (await getProfil()) redirect("/");
  return (
    <div className="flex min-h-dvh flex-col bg-subtle">
      <header className="flex h-16 items-center px-6 lg:h-20 lg:px-12">
        <Logo />
      </header>
      <main id="isi" className="flex-1">
        {children}
      </main>
    </div>
  );
}
