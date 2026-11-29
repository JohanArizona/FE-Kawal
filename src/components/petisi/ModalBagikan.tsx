"use client";

import type { ReactNode } from "react";
import { Copy, Link2, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Modal, useToast } from "@/components/ui";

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
  const teks = `${judul} — dukung petisi ini di Kawal`;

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
      href: `https://wa.me/?text=${encodeURIComponent(`${teks} ${url}`)}`,
    },
    {
      label: "X",
      ikon: <IkonX />,
      href: `https://x.com/intent/post?text=${encodeURIComponent(teks)}&url=${encodeURIComponent(url)}`,
    },
    {
      label: "Facebook",
      ikon: <IkonFacebook />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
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

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {children}
    </svg>
  );
}

function IkonWhatsApp() {
  return (
    <Svg>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 1 1 6.99 3.86Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.88 2.4 1.01 2.56c.12.17 1.74 2.66 4.22 3.73.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </Svg>
  );
}

function IkonX() {
  return (
    <Svg>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.1 14.45Z" />
    </Svg>
  );
}

function IkonFacebook() {
  return (
    <Svg>
      <path d="M13.5 21.95V13.5h2.85l.43-3.3H13.5V8.1c0-.95.27-1.6 1.63-1.6h1.74V3.55c-.3-.04-1.33-.13-2.53-.13-2.5 0-4.22 1.53-4.22 4.34v2.44H7.27v3.3h2.85v8.45h3.38Z" />
    </Svg>
  );
}
