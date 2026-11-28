import Link from "next/link";
import { Logo } from "./Logo";

/** Kaki halaman publik (Footer di Figma): latar merah, empat kolom tautan, baris legal. */
const KOLOM = [
  {
    judul: "Petisi",
    tautan: [
      { href: "/petisi", label: "Jelajahi petisi" },
      { href: "/buat", label: "Buat petisi" },
      { href: "/ditolak", label: "Petisi ditolak" },
    ],
  },
  {
    judul: "Kawal",
    tautan: [
      { href: "/info/cara-kerja", label: "Cara kerja" },
      { href: "/info/rapor-instansi", label: "Rapor instansi" },
      { href: "/info/tentang", label: "Tentang kami" },
    ],
  },
  {
    judul: "Bantuan",
    tautan: [
      { href: "/info/bantuan", label: "Pusat bantuan" },
      { href: "/info/aturan", label: "Aturan petisi" },
      { href: "/info/kontak", label: "Hubungi kami" },
    ],
  },
  {
    judul: "Instansi",
    tautan: [
      { href: "/instansi/masuk", label: "Masuk petugas" },
      { href: "/info/panduan-instansi", label: "Panduan menanggapi" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-brand text-white">
      <div className="kontainer pt-16 pb-10 lg:pt-24">
        <div className="flex flex-col gap-12 pb-12 lg:flex-row lg:justify-between lg:pb-20">
          <div className="flex max-w-[340px] flex-col gap-6">
            <Logo tone="paper" />
            <p className="text-body-m font-medium">
              Kanal petisi resmi untuk pemerintah. Petisi yang mencapai 10.000 dukungan wajib dijawab instansi
              tujuan dalam 30 hari.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:gap-18">
            {KOLOM.map((k) => (
              <div key={k.judul} className="flex flex-col gap-4">
                <p className="text-eyebrow text-brand-muted uppercase">{k.judul}</p>
                {k.tautan.map((t) => (
                  <Link key={t.href} href={t.href} className="text-body-m font-medium hover:underline">
                    {t.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/28 pt-8 text-body-s font-medium sm:flex-row sm:justify-between">
          <p>© 2026 Kawal. Hak cipta dilindungi.</p>
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <Link href="/info/syarat" className="hover:underline">
              Syarat & ketentuan
            </Link>
            <Link href="/info/privasi" className="hover:underline">
              Kebijakan privasi
            </Link>
            <Link href="/info/aksesibilitas" className="hover:underline">
              Aksesibilitas
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
