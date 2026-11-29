import type { Metadata } from "next";
import localFont from "next/font/local";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

/** Font utama desain (Plus Jakarta Sans, variabel 200 sampai 800). Disimpan lokal di app/fonts. */
const jakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

/** Geist hanya dipakai untuk wordmark logo "kawal." */
const geist = localFont({
  src: "./fonts/Geist-SemiBold.woff2",
  variable: "--font-geist",
  weight: "600",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://kawal.site"),
  title: { default: "Kawal · Petisi resmi untuk pemerintah", template: "%s · Kawal" },
  description:
    "Kanal petisi resmi untuk pemerintah. Petisi yang mencapai 10.000 dukungan wajib dijawab instansi tujuan dalam 30 hari.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning hanya berlaku untuk atribut <html> itu sendiri: ekstensi peramban
    // (mis. data-sc-extension) sering menambah atribut di sini sebelum React selesai memuat.
    <html lang="id" className={`${jakarta.variable} ${geist.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-white">
        <a
          href="#isi"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-md focus:bg-inverse focus:px-4 focus:py-2 focus:text-white"
        >
          Lompat ke isi
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
