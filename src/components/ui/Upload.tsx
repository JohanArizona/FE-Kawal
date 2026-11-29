"use client";

import { useId, useRef } from "react";
import { AlertTriangle, Plus, Upload as IkonUnggah, X } from "lucide-react";
import { cn } from "@/lib/cn";

/** Satu object URL per berkas, dicabut saat berkas dihapus dari daftar. */
const urlPratinjau = new WeakMap<File, string>();
function urlUntuk(f: File) {
  let u = urlPratinjau.get(f);
  if (!u) {
    u = URL.createObjectURL(f);
    urlPratinjau.set(f, u);
  }
  return u;
}
function cabut(f: File) {
  const u = urlPratinjau.get(f);
  if (u) URL.revokeObjectURL(u);
  urlPratinjau.delete(f);
}

/**
 * Area unggah gambar (komponen "Upload" di Figma): pratinjau 160x120 dengan tombol hapus,
 * lalu kotak putus-putus "Tambah gambar" selama slot masih ada.
 * Berkas yang jenis atau ukurannya tidak sesuai tidak dimasukkan, alasannya dikirim lewat `onTolak`.
 * Dibuat FE 2 untuk SCR-W08 sesuai kontrak props di docs/PEMBAGIAN.md bagian 6 (pemilik akhir: FE 1).
 *
 *   <Upload label="Gambar pendukung (opsional, maksimal 3)" accept={["image/jpeg", "image/png"]}
 *           maks={3} ukuranMaksMb={2} berkas={gambar} onChange={setGambar} galat={galat.gambar} />
 */
export function Upload({
  label,
  accept,
  maks,
  ukuranMaksMb,
  berkas,
  onChange,
  onTolak,
  galat,
  className,
}: {
  label: string;
  /** Jenis MIME yang diterima, misalnya ["image/jpeg", "image/png"]. */
  accept: string[];
  maks: number;
  ukuranMaksMb: number;
  berkas: File[];
  onChange: (berkas: File[]) => void;
  onTolak?: (pesan: string) => void;
  galat?: string;
  className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  const sisa = maks - berkas.length;
  const jenis = accept.map((a) => a.split("/")[1]?.toUpperCase().replace("JPEG", "JPG")).join("/");

  function tambah(daftar: FileList | null) {
    if (!daftar) return;
    const masuk: File[] = [];
    for (const f of Array.from(daftar)) {
      if (!accept.includes(f.type)) {
        onTolak?.(`${f.name} tidak didukung. Gunakan ${jenis}.`);
      } else if (f.size > ukuranMaksMb * 1024 * 1024) {
        onTolak?.(`${f.name} lebih dari ${ukuranMaksMb} MB.`);
      } else if (berkas.length + masuk.length >= maks) {
        onTolak?.(`Maksimal ${maks} gambar.`);
        break;
      } else {
        masuk.push(f);
      }
    }
    if (masuk.length) onChange([...berkas, ...masuk]);
  }

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <p id={`${id}-label`} className="text-label-s text-fg">
        {label}
      </p>
      <div className="flex flex-wrap gap-3">
        {berkas.map((f, i) => (
          <div
            key={`${f.name}-${f.lastModified}-${i}`}
            className="relative h-[120px] w-[160px] max-sm:size-[100px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau object URL lokal */}
            <img
              src={urlUntuk(f)}
              alt={`Gambar ${i + 1}: ${f.name}`}
              className="size-full rounded-md object-cover"
            />
            <button
              type="button"
              aria-label={`Hapus gambar ${i + 1}`}
              onClick={() => {
                cabut(f);
                onChange(berkas.filter((_, j) => j !== i));
              }}
              className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-white text-fg shadow-float hover:bg-subtle"
            >
              <X className="size-3.5 stroke-[2]" aria-hidden />
            </button>
          </div>
        ))}
        {sisa > 0 && (
          <button
            type="button"
            aria-describedby={`${id}-label${galat ? ` ${id}-galat` : ""}`}
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              tambah(e.dataTransfer.files);
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-subtle text-center transition-colors hover:bg-muted",
              "min-h-[120px] min-w-[220px] flex-1 px-6 py-5 max-sm:size-[100px] max-sm:min-h-0 max-sm:min-w-0 max-sm:flex-none max-sm:gap-1 max-sm:rounded-md max-sm:border-solid max-sm:border-line max-sm:bg-white max-sm:p-2",
              galat ? "border-brand" : "border-line-strong",
            )}
          >
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-white text-fg max-sm:hidden">
              <IkonUnggah className="size-[22px] stroke-[1.75]" aria-hidden />
            </span>
            <Plus className="size-6 stroke-[1.75] text-fg-secondary sm:hidden" aria-hidden />
            <span className="text-label-m text-fg max-sm:text-label-s max-sm:text-fg-secondary">
              <span className="sm:hidden">Tambah</span>
              <span className="max-sm:hidden">Tambah gambar</span>
            </span>
            <span className="text-body-s text-fg-secondary max-sm:sr-only">
              {sisa} slot tersisa · {jenis} maks. {ukuranMaksMb} MB
            </span>
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        multiple
        accept={accept.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          tambah(e.target.files);
          e.target.value = "";
        }}
      />
      {galat && (
        <p id={`${id}-galat`} className="flex items-center gap-1.5 text-body-s text-brand">
          <AlertTriangle className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
          {galat}
        </p>
      )}
    </div>
  );
}
