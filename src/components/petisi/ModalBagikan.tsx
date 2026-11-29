"use client";

import { Copy, Link2, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Modal, useToast } from "@/components/ui";
import { IkonFacebook, IkonWhatsApp, IkonX, tautanBagikan } from "./IkonMerek";

/**
 * MOD-08 Modal Bagikan Petisi. Props final sesuai kontrak di docs/PEMBAGIAN.md bagian 6:
 * `open`, `onClose`, `url`, `judul`. Dipakai di W00, Detail Petisi (FE 1), W07, dan W09 (FE 2).
 * Web: modal 440px dengan ikon. Seluler: bottom sheet tanpa ikon.
 *
 *   <ModalBagikan open={buka} onClose={() => setBuka(false)}
 *                 url="https://kawal.site/petisi/KWL-2026-000412" judul="Hapus syarat batas usia" />
 */
export function ModalBagikan({
  open,
  onClose,
  url,
  judul,
}: {
  open: boolean;
  onClose: () => void;
  url: string;
  judul: string;
}) {
  const toast = useToast();
  const tampil = url.replace(/^https?:\/\//, "");
  const t = tautanBagikan(url, judul);

  async function salin() {
    try {
      await navigator.clipboard.writeText(url);
      toast("Tautan petisi disalin");
    } catch {
      toast("Tautan tidak dapat disalin. Salin manual dari kotak tautan.", "error");
    }
  }

  const tujuan = [
    {
      label: "WhatsApp",
      ikon: <IkonWhatsApp />,
      href: t.whatsapp,
    },
    {
      label: "X",
      ikon: <IkonX />,
      href: t.x,
    },
    {
      label: "Facebook",
      ikon: <IkonFacebook />,
      href: t.facebook,
    },
  ];

  const ubin =
    "flex h-[62px] flex-col items-center justify-center gap-1.5 rounded-md border border-line bg-white text-label-s text-fg transition-colors hover:bg-subtle [&_svg]:size-[18px]";

  return (
    <Modal
      open={open}
      onClose={onClose}
      judul="Bagikan petisi"
      ikon={<Share2 />}
      ikonDesktopSaja
      className="sm:max-w-[436px]"
      deskripsi={
        <>
          <span className="hidden sm:inline">
            Ajak lebih banyak warga mendukung. Pratinjau tautan menampilkan judul, jumlah dukungan, dan gambar
            petisi.
          </span>
          <span className="sm:hidden">Ajak lebih banyak warga mendukung petisi ini.</span>
        </>
      }
    >
      <div className="-mt-1 flex h-12 items-center gap-2 rounded-md bg-subtle pr-1.5 pl-3.5">
        <input
          readOnly
          value={tampil}
          aria-label="Tautan petisi"
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 bg-transparent text-body-s text-fg outline-none"
        />
        <button
          type="button"
          onClick={salin}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm bg-inverse px-3 text-label-s text-white hover:bg-navy-700 [&_svg]:size-4 [&_svg]:stroke-[1.75]"
        >
          <Copy aria-hidden className="max-sm:hidden" />
          Salin
        </button>
      </div>
      <ul className="-mt-1 grid grid-cols-4 gap-2">
        {tujuan.map((t) => (
          <li key={t.label}>
            <a
              href={t.href}
              target="_blank"
              rel="noopener noreferrer"
              className={ubin}
              aria-label={`Bagikan ke ${t.label} (jendela baru)`}
            >
              {t.ikon}
              {t.label}
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={salin} className={cn(ubin, "w-full [&_svg]:stroke-[1.75]")}>
            <Link2 aria-hidden />
            <span className="sm:hidden">Salin</span>
            <span className="hidden sm:inline">Salin tautan</span>
          </button>
        </li>
      </ul>
    </Modal>
  );
}
