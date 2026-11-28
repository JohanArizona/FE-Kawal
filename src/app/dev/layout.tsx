import { notFound } from "next/navigation";

/** Halaman bantu pengembangan. Tidak tersedia di produksi kecuali mode mock aktif. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production" && process.env.API_MOCK !== "1") notFound();
  return (
    <main id="isi" className="min-h-dvh bg-white">
      {children}
    </main>
  );
}
