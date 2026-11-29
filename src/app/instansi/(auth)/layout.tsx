import { Lock } from "lucide-react";

/**
 * Halaman aktivasi, masuk, OTP, dan sandi untuk Petugas. Tidak butuh sesi.
 * Latar merah dengan foto Istana tipis dan kartu putih di tengah (frame SCR-P01 sampai P03).
 */
export default function StafAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-brand">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/gambar/hero-istana.jpg"
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover opacity-20 mix-blend-luminosity"
      />
      <main
        id="isi"
        className="flex flex-1 items-start justify-center px-4 pt-6 pb-6 sm:items-center sm:py-6"
      >
        {children}
      </main>
      <p className="flex items-center justify-center gap-2 px-6 pb-6 text-center text-body-s text-white [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
        <Lock aria-hidden /> Akses khusus petugas instansi terdaftar. Setiap aktivitas tercatat.
      </p>
    </div>
  );
}
