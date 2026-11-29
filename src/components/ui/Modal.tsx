"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./Button";

/**
 * Modal sesuai MOD-01 dst.: kartu putih 440px, radius 16, padding 32, latar navy redup.
 * Memakai <dialog> bawaan peramban, jadi fokus terkunci di dalam modal dan Esc menutup.
 * Di layar kecil modal otomatis tampil sebagai bottom sheet (lihat prop `sheet`).
 *
 *   const [buka, setBuka] = useState(false);
 *   <Modal open={buka} onClose={() => setBuka(false)} judul="Masuk untuk mendukung"
 *          deskripsi="Dukungan harus berasal dari warga terverifikasi."
 *          ikon={<Lock />}
 *          aksi={<><Button block size="l">Masuk</Button><Button block size="l" variant="outline">Daftar</Button></>} />
 */
export function Modal({
  open,
  onClose,
  judul,
  deskripsi,
  ikon,
  aksi,
  children,
  sheet = "seluler",
  ikonDesktopSaja,
  className,
}: {
  open: boolean;
  onClose: () => void;
  judul: string;
  deskripsi?: ReactNode;
  ikon?: ReactNode;
  /** Tombol-tombol aksi di bagian bawah, ditumpuk penuh lebar. */
  aksi?: ReactNode;
  children?: ReactNode;
  /** "seluler": bottom sheet di bawah 640px, modal di atasnya. "selalu": selalu bottom sheet. "tidak": selalu modal. */
  sheet?: "seluler" | "selalu" | "tidak";
  /** Sembunyikan ikon di bawah 640px (frame seluler MOD-03 tidak memakai ikon). */
  ikonDesktopSaja?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idJudul = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const gayaSheet = "mt-auto mb-0 w-full max-w-none rounded-t-xl rounded-b-none px-6 pt-3 pb-8";
  const gayaModal = "m-auto w-[calc(100%-32px)] max-w-[440px] rounded-lg p-8";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby={idJudul}
      className={cn(
        "bg-white text-fg shadow-float backdrop:bg-navy-900/55",
        sheet === "selalu" && gayaSheet,
        sheet === "tidak" && gayaModal,
        sheet === "seluler" &&
          cn(gayaSheet, "sm:m-auto sm:w-[calc(100%-32px)] sm:max-w-[440px] sm:rounded-lg sm:p-8"),
        className,
      )}
    >
      {sheet !== "tidak" && (
        <div
          aria-hidden
          className={cn(
            "mx-auto mb-5 h-1 w-10 rounded-full bg-line-strong",
            sheet === "seluler" && "sm:hidden",
          )}
        />
      )}
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <div className="flex flex-1 flex-col gap-3">
            {ikon && (
              <span
                className={cn(
                  "inline-flex size-12 items-center justify-center rounded-full bg-subtle text-fg [&_svg]:size-6 [&_svg]:stroke-[1.75]",
                  ikonDesktopSaja && "max-sm:hidden",
                )}
              >
                {ikon}
              </span>
            )}
            <h2 id={idJudul} className="text-h2">
              {judul}
            </h2>
            {deskripsi && <div className="text-body-m text-fg-secondary">{deskripsi}</div>}
          </div>
          <IconButton label="Tutup" onClick={onClose} className="-mt-1 -mr-2 size-9">
            <X />
          </IconButton>
        </div>
        {children}
        {aksi && <div className="flex flex-col gap-3 pt-1">{aksi}</div>}
      </div>
    </dialog>
  );
}

/** Bottom sheet di semua ukuran layar. Sama dengan <Modal sheet="selalu" />. */
export function BottomSheet(props: Omit<Parameters<typeof Modal>[0], "sheet">) {
  return <Modal {...props} sheet="selalu" />;
}
