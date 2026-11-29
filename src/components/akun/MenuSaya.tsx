"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, CircleCheck, Inbox, ListFilter, LogOut, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { useGalatUmum } from "./galat";

type Profil = components["schemas"]["ProfilDto"];

const MENU = [
  { href: "/saya/petisi", label: "Petisi saya", ikon: <Inbox aria-hidden /> },
  { href: "/saya/dukungan", label: "Petisi yang saya dukung", ikon: <CircleCheck aria-hidden /> },
  { href: "/saya/notifikasi", label: "Notifikasi", ikon: <Bell aria-hidden /> },
  { href: "/saya/pengaturan", label: "Pengaturan notifikasi", ikon: <ListFilter aria-hidden /> },
];

/**
 * Menu samping area /saya (SCR-W10 s.d. W13). Di seluler menjadi deretan tautan yang bisa digeser.
 * Lencana di Notifikasi memakai notifikasi_belum_dibaca dari /auth/me.
 */
export function MenuSaya({ profil }: { profil: Profil }) {
  const path = usePathname();
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [keluar, setKeluar] = useState(false);

  async function keluarAkun() {
    setKeluar(true);
    const res = await api.POST("/api/v1/auth/logout").catch((e) => {
      galatUmum(e);
      return null;
    });
    if (res && (res.response.ok || res.response.status === 401)) {
      router.replace("/");
      router.refresh();
    } else setKeluar(false);
  }

  // Seluler (frame W12/W13): menu tidak tampil, navigasi /saya lewat laci di bilah atas.
  return (
    <aside className="flex w-[200px] shrink-0 flex-col gap-6 max-lg:w-full max-lg:gap-4 max-sm:hidden">
      <div className="flex items-center gap-3 max-lg:hidden">
        <Avatar nama={profil.nama} className="size-10" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-label-s text-fg">{profil.nama}</span>
          <span className="flex items-center gap-1 text-body-s text-success">
            <ShieldCheck className="size-3.5 stroke-[1.75]" aria-hidden />
            Terverifikasi
          </span>
        </div>
      </div>
      <nav aria-label="Menu akun" className="max-lg:-mx-6 max-lg:overflow-x-auto max-lg:px-6">
        <ul className="flex flex-col gap-1 max-lg:min-w-max max-lg:flex-row max-lg:gap-2">
          {MENU.map((m) => {
            const kini = path === m.href || path.startsWith(`${m.href}/`);
            return (
              <li key={m.href}>
                <Link
                  href={m.href}
                  aria-current={kini ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-md px-3 py-2.5 text-body-s whitespace-nowrap transition-colors [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
                    kini ? "bg-white font-medium text-fg" : "text-fg-secondary hover:bg-white hover:text-fg",
                    "max-lg:rounded-full max-lg:border max-lg:border-line max-lg:bg-white",
                    kini && "max-lg:border-inverse",
                  )}
                >
                  {m.ikon}
                  {m.label}
                  {m.href === "/saya/notifikasi" && profil.notifikasi_belum_dibaca > 0 && (
                    <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-label-s text-white">
                      {profil.notifikasi_belum_dibaca}
                      <span className="sr-only"> belum dibaca</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-line pt-4 max-lg:hidden">
        <button
          type="button"
          onClick={keluarAkun}
          disabled={keluar}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-body-s text-fg-secondary hover:bg-white hover:text-fg disabled:opacity-50"
        >
          <LogOut className="size-4 stroke-[1.75]" aria-hidden />
          {keluar ? "Keluar…" : "Keluar"}
        </button>
      </div>
    </aside>
  );
}
