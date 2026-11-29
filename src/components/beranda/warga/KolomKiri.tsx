import Link from "next/link";
import { BadgeCheck, Bell, Inbox, LayoutGrid, ListFilter, Users } from "lucide-react";
import type { Profil } from "@/lib/auth";
import { Avatar, Button } from "@/components/ui";

/** Kolom kiri Beranda Warga: profil, menu pintas, dan tombol Buat petisi. */
export function KolomKiri({ profil }: { profil: Profil }) {
  const menu = [
    { href: "/", label: "Beranda", ikon: <LayoutGrid />, aktif: true },
    { href: "/saya/petisi", label: "Petisi saya", ikon: <Inbox /> },
    { href: "/saya/dukungan", label: "Petisi yang saya dukung", ikon: <Users /> },
    {
      href: "/saya/notifikasi",
      label: "Notifikasi",
      ikon: <Bell />,
      jumlah: profil.notifikasi_belum_dibaca,
    },
    { href: "/saya/pengaturan", label: "Pengaturan notifikasi", ikon: <ListFilter /> },
  ];
  return (
    <aside className="sticky top-24 flex flex-col gap-1" aria-label="Menu warga">
      <div className="mb-1 flex items-center gap-3">
        <Avatar nama={profil.nama} className="size-11 text-label-m" />
        <div className="min-w-0">
          <p className="truncate text-h4">{profil.nama}</p>
          <p className="flex items-center gap-1 text-label-s text-success">
            <BadgeCheck className="size-3.5 stroke-[1.75]" aria-hidden /> Terverifikasi
          </p>
        </div>
      </div>
      <nav className="flex flex-col gap-1">
        {menu.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            aria-current={m.aktif ? "page" : undefined}
            className="flex h-[41px] items-center gap-3 rounded-md px-3 text-body-s font-medium text-fg-secondary transition-colors hover:bg-white hover:text-fg aria-[current=page]:bg-white aria-[current=page]:text-fg [&_svg]:size-[18px] [&_svg]:stroke-[1.75]"
          >
            {m.ikon}
            <span className="flex-1">{m.label}</span>
            {!!m.jumlah && (
              <span className="inline-flex size-[21px] items-center justify-center rounded-full bg-brand text-label-s text-white">
                <span className="sr-only">belum dibaca: </span>
                {m.jumlah > 9 ? "9+" : m.jumlah}
              </span>
            )}
          </Link>
        ))}
      </nav>
      <hr className="my-1 border-line" />
      <Button href="/buat" block>
        Buat petisi
      </Button>
    </aside>
  );
}
