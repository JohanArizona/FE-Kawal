import { Logo } from "@/components/layout/Logo";

/** Halaman masuk, OTP, aktivasi, dan sandi untuk staf. Tidak butuh sesi. */
export default function StafAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-subtle">
      <header className="flex h-16 items-center px-6 lg:h-20 lg:px-12">
        <Logo href={null} />
      </header>
      <main id="isi" className="flex-1">
        {children}
      </main>
    </div>
  );
}
