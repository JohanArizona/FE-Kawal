"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, Building2, ChevronDown, IdCard, LogOut, Menu, X } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { api } from "@/lib/api/client";
import { pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Avatar, Button, IconButton, Modal, SearchBox, useToast } from "@/components/ui";
import { Logo } from "./Logo";

type Profil = components["schemas"]["ProfilDto"];
type Tautan = { href: string; label: string };

/**
 * Navigasi atas (komponen "Nav" di Figma).
 * - Guest: tautan publik, cari, Masuk, Daftar.
 * - Warga: tautan publik, cari, Buat petisi, lonceng notifikasi, menu akun (OVL-01). Seluler: lonceng + menu.
 * - Admin/Petugas: tautan panel staf dan menu akun (OVL-04, OVL-05).
 * - Seluler: tombol menu membuka laci (OVL-02).
 * - Keluar selalu lewat Modal Konfirmasi Keluar (MOD-03) sebelum memanggil logout.
 * theme="on-brand" untuk hero merah di Beranda guest.
 */
const PUBLIK: Tautan[] = [
  { href: "/", label: "Beranda" },
  { href: "/ditanggapi", label: "Petisi Ditanggapi" },
  { href: "/ditolak", label: "Petisi Ditolak" },
];

/** Label sesuai Nav staf di Figma (SCR-A04, SCR-P04). */
const ADMIN: Tautan[] = [
  { href: "/admin", label: "Dasbor" },
  { href: "/admin/pemeriksaan", label: "Antrean Pemeriksaan" },
  { href: "/admin/pengawasan", label: "Pengawasan Tanggapan" },
  { href: "/admin/petugas", label: "Akun Petugas" },
  { href: "/admin/komentar", label: "Moderasi Komentar" },
];

const PETUGAS: Tautan[] = [{ href: "/instansi", label: "Kotak Masuk" }];

/** Menu akun warga (OVL-01). */
const MENU_WARGA: Tautan[] = [
  { href: "/", label: "Beranda saya" },
  { href: "/saya/petisi", label: "Petisi saya" },
  { href: "/saya/dukungan", label: "Petisi yang saya dukung" },
  { href: "/saya/pengaturan", label: "Pengaturan notifikasi" },
];

/** Laci seluler warga. Lonceng tampil di bilah atas; Buat petisi pindah ke laci di seluler. */
const LACI_WARGA: Tautan[] = [
  { href: "/buat", label: "Buat petisi" },
  { href: "/saya/petisi", label: "Petisi saya" },
  { href: "/saya/dukungan", label: "Petisi yang saya dukung" },
  { href: "/saya/notifikasi", label: "Notifikasi" },
  { href: "/saya/pengaturan", label: "Pengaturan notifikasi" },
];

export function Nav({
  profil,
  theme = "on-white",
}: {
  profil: Profil | null;
  theme?: "on-white" | "on-brand";
}) {
  const path = usePathname();
  const [laciDi, setLaciDi] = useState<string | null>(null);
  // Laci tertutup sendiri saat pindah halaman karena hanya terbuka untuk path tempat ia dibuka.
  const laci = laciDi === path;
  const setLaci = (buka: boolean) => setLaciDi(buka ? path : null);
  // Beranda Guest memakai Nav merah di atas hero (frame Web / Beranda · Revisi).
  const merah = theme === "on-brand" || (path === "/" && !profil);
  const peran = profil?.peran ?? null;
  const tautan = peran === "admin" ? ADMIN : peran === "petugas" ? PETUGAS : PUBLIK;
  const staf = peran === "admin" || peran === "petugas";
  const beranda = peran === "admin" ? "/admin" : peran === "petugas" ? "/instansi" : "/";

  const aktif = (href: string) =>
    href === "/instansi"
      ? path === href || path.startsWith("/instansi/petisi")
      : href === "/" || href === "/admin"
        ? path === href
        : path.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-40",
        merah ? "bg-brand text-white" : "border-b border-line bg-white",
        merah && "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between pr-4 pl-6 lg:h-20 lg:px-12">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-3">
            <Logo tone={merah ? "paper" : "ink"} href={beranda} />
            {staf && (
              <span className="inline-flex h-6 items-center rounded-full bg-inverse px-2.5 text-label-s text-white">
                {peran === "admin" ? "Admin" : "Instansi"}
              </span>
            )}
          </div>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 lg:flex">
            {tautan.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={aktif(t.href) ? "page" : undefined}
                className={cn(
                  "text-label-m transition-colors",
                  merah
                    ? "text-brand-muted hover:text-white aria-[current=page]:text-white"
                    : "text-fg-secondary hover:text-fg aria-[current=page]:text-fg",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 lg:gap-3">
          {!staf && (
            <SearchBox tone={merah ? "on-brand" : "on-white"} className="hidden w-[220px] lg:block" />
          )}

          {!profil && (
            <>
              <Button
                href="/masuk"
                variant="ghost"
                className={cn("hidden lg:inline-flex", merah && "text-white hover:bg-white/10")}
              >
                Masuk
              </Button>
              <Button href="/daftar" variant={merah ? "light" : "primary"} className="hidden lg:inline-flex">
                Daftar
              </Button>
              <Button href="/buat" variant={merah ? "light" : "primary"} className="lg:hidden">
                Buat petisi
              </Button>
            </>
          )}

          {peran === "warga" && (
            <>
              {/* Seluler (frame warga Revisi · Mobile): hanya lonceng dan menu; Buat petisi ada di laci. */}
              <Button href="/buat" variant={merah ? "light" : "primary"} className="hidden lg:inline-flex">
                Buat petisi
              </Button>
              <Link
                href="/saya/notifikasi"
                aria-label={`Notifikasi, ${profil!.notifikasi_belum_dibaca} belum dibaca`}
                className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-subtle"
              >
                <Bell className="size-5 stroke-[1.75]" aria-hidden />
                {profil!.notifikasi_belum_dibaca > 0 && (
                  <span className="absolute top-0 right-0 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[11px] font-semibold text-white">
                    {profil!.notifikasi_belum_dibaca > 9 ? "9+" : profil!.notifikasi_belum_dibaca}
                  </span>
                )}
              </Link>
            </>
          )}

          {profil && (
            <MenuAkun
              profil={profil}
              item={peran === "warga" ? MENU_WARGA : []}
              className="hidden lg:block"
            />
          )}

          <IconButton
            label="Buka menu"
            onClick={() => setLaci(true)}
            className={cn("lg:hidden", merah && "text-white hover:bg-white/10")}
          >
            <Menu />
          </IconButton>
        </div>
      </div>

      {laci && (
        <Laci onClose={() => setLaci(false)}>
          <nav aria-label="Navigasi seluler" className="flex flex-col">
            {tautan.map((t) => (
              <Link key={t.href} href={t.href} className="border-b border-line py-4 text-h4">
                {t.label}
              </Link>
            ))}
            {peran === "warga" &&
              LACI_WARGA.map((t) => (
                <Link key={t.href} href={t.href} className="border-b border-line py-4 text-h4">
                  {t.label}
                </Link>
              ))}
          </nav>
          {!staf && <SearchBox className="mt-6" />}
          <div className="mt-6 flex flex-col gap-3">
            {profil ? (
              <TombolKeluar profil={profil} />
            ) : (
              <>
                <Button href="/daftar" size="l" block iconLeft={<IdCard />}>
                  Daftar dengan KTP-el
                </Button>
                <Button href="/masuk" size="l" variant="outline" block>
                  Masuk
                </Button>
              </>
            )}
          </div>
        </Laci>
      )}
    </header>
  );
}

function Laci({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-50 flex flex-col bg-white text-fg lg:hidden"
    >
      <div className="flex h-16 items-center justify-between pr-4 pl-6">
        <Logo />
        <IconButton label="Tutup menu" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      <div className="flex-1 overflow-y-auto px-6 pb-8">{children}</div>
    </div>
  );
}

/**
 * MOD-03 Modal Konfirmasi Keluar. Web: modal dengan ikon, aksi Batal dan Keluar sebaris di kanan.
 * Seluler: bottom sheet, Keluar penuh lebar di atas Batal.
 */
function ModalKeluar({ profil, open, onClose }: { profil: Profil; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [memuat, setMemuat] = useState(false);

  async function keluar() {
    setMemuat(true);
    try {
      const res = await api.POST("/api/v1/auth/logout");
      // 401 berarti sesi memang sudah habis, anggap berhasil keluar.
      if (res.response.status !== 401) unwrap(res);
      const tujuan =
        profil.peran === "admin" ? "/admin/masuk" : profil.peran === "petugas" ? "/instansi/masuk" : "/";
      onClose();
      router.replace(tujuan);
      router.refresh();
    } catch (e) {
      toast(pesanGalatUmum(e), "error");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      judul="Keluar dari Kawal?"
      ikon={<LogOut />}
      deskripsi="Untuk masuk kembali, Anda perlu memasukkan kode yang kami kirim ke email."
      ikonDesktopSaja
      className="sm:max-w-[420px]"
    >
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end sm:gap-2">
        <Button
          size="l"
          variant="outline"
          onClick={onClose}
          disabled={memuat}
          className="order-2 w-full sm:order-1 sm:w-auto sm:border-transparent sm:bg-transparent sm:px-5"
        >
          Batal
        </Button>
        <Button size="l" onClick={keluar} loading={memuat} className="order-1 w-full sm:order-2 sm:w-auto">
          Keluar
        </Button>
      </div>
    </Modal>
  );
}

function TombolKeluar({ profil }: { profil: Profil }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <Button size="l" variant="outline" block iconLeft={<LogOut />} onClick={() => setBuka(true)}>
        Keluar
      </Button>
      <ModalKeluar profil={profil} open={buka} onClose={() => setBuka(false)} />
    </>
  );
}

function MenuAkun({ profil, item, className }: { profil: Profil; item: Tautan[]; className?: string }) {
  const [buka, setBuka] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setBuka(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={buka}
        aria-label="Menu akun"
        onClick={() => setBuka((b) => !b)}
        className="flex items-center gap-2.5 rounded-full"
      >
        {profil.peran === "petugas" && profil.instansi && (
          <span className="flex items-center gap-2 text-label-s text-fg [&_svg]:size-4 [&_svg]:stroke-[1.75]">
            <Building2 aria-hidden className="text-fg-secondary" />
            {profil.instansi.nama}
          </span>
        )}
        <Avatar nama={profil.nama} />
        {profil.peran === "admin" && <span className="text-label-s text-fg">{profil.nama}</span>}
        <ChevronDown className="size-4 stroke-[1.75]" aria-hidden />
      </button>
      {buka && (
        <div
          role="menu"
          className="absolute top-12 right-0 w-64 rounded-md border border-line bg-white p-2 text-fg shadow-float"
        >
          <div className="border-b border-line px-3 pt-2 pb-3">
            <p className="text-label-m">{profil.nama}</p>
            <p className="truncate text-body-s text-fg-secondary">{profil.instansi?.nama ?? profil.email}</p>
          </div>
          <div className="flex flex-col py-1">
            {item.map((t) => (
              <Link
                key={t.href}
                role="menuitem"
                href={t.href}
                onClick={() => setBuka(false)}
                className="rounded-sm px-3 py-2.5 text-body-s font-medium hover:bg-subtle"
              >
                {t.label}
              </Link>
            ))}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setBuka(false);
                setKonfirmasi(true);
              }}
              className="flex items-center gap-2 rounded-sm px-3 py-2.5 text-left text-body-s font-medium text-brand hover:bg-brand-subtle"
            >
              <LogOut className="size-4 stroke-[1.75]" aria-hidden /> Keluar
            </button>
          </div>
        </div>
      )}
      <ModalKeluar profil={profil} open={konfirmasi} onClose={() => setKonfirmasi(false)} />
    </div>
  );
}
