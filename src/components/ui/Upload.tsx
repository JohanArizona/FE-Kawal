"use client";

import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react";
import { AlertTriangle, FileText, Plus, Upload as IkonUpload, X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Unggah berkas (komponen "Upload" di Figma): area seret-lepas bergaris putus, ikon dalam lingkaran putih,
 * judul "Seret foto ke sini atau pilih file", keterangan format dan ukuran.
 * Berkas terpilih tampil sebagai pratinjau 160x120 (gambar) atau kartu nama berkas (PDF) dengan tombol hapus.
 * Komponen terkendali: simpan `berkas` di state induk.
 * `accept` boleh string ("image/jpeg,image/png") atau array (["image/jpeg", "image/png"]).
 * Bila `onTolak` diisi, alasan berkas ditolak dikirim ke induk (tampilkan lewat `galat`), bukan ditampilkan sendiri.
 *
 *   const [gambar, setGambar] = useState<File[]>([]);
 *   <Upload label="Gambar pendukung (opsional, maksimal 3)" accept="image/jpeg,image/png"
 *           maks={3} ukuranMaksMb={5} berkas={gambar} onChange={setGambar} galat={galat.gambar} />
 */
export function Upload({
  accept,
  maks,
  ukuranMaksMb,
  berkas,
  onChange,
  onTolak,
  galat,
  label,
  judul,
  keterangan,
  disabled,
  className,
}: {
  /** Daftar tipe MIME atau ekstensi, misalnya "image/jpeg,image/png" atau ["image/jpeg", "image/png"]. */
  accept: string | string[];
  /** Jumlah berkas maksimal. */
  maks: number;
  ukuranMaksMb: number;
  berkas: File[];
  onChange: (berkas: File[]) => void;
  /** Dipanggil dengan alasan bila ada berkas yang ditolak (format, ukuran, atau jumlah). */
  onTolak?: (pesan: string) => void;
  /** Pesan galat dari luar, misalnya dari VALIDASI_GAGAL. */
  galat?: string;
  label?: string;
  judul?: string;
  keterangan?: string;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [seret, setSeret] = useState(false);
  const [galatLokal, setGalatLokal] = useState<string | null>(null);
  const sisa = maks - berkas.length;
  const penuh = sisa <= 0;
  const pesan = galat ?? galatLokal;

  const daftarAccept = Array.isArray(accept) ? accept.join(",") : accept;
  const jenis = useMemo(
    () =>
      daftarAccept
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    [daftarAccept],
  );
  const formatTampil = useMemo(() => {
    const nama = jenis
      .map((j) => (j.includes("/") ? j.split("/")[1] : j.replace(".", "")))
      .map((s) => {
        if (s === "jpeg" || s === "jpg") return "JPG";
        if (s === "*") return "berkas";
        return s.toUpperCase();
      });
    return [...new Set(nama)].join("/");
  }, [jenis]);

  function cocok(f: File) {
    const tipe = f.type.toLowerCase();
    const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
    return jenis.some((j) =>
      j.endsWith("/*") ? tipe.startsWith(j.slice(0, -1)) : j.startsWith(".") ? j === ext : j === tipe,
    );
  }

  function tambah(daftar: FileList | File[]) {
    const masuk = Array.from(daftar);
    const salahFormat = masuk.filter((f) => !cocok(f));
    const terlaluBesar = masuk.filter((f) => cocok(f) && f.size > ukuranMaksMb * 1024 * 1024);
    const sah = masuk.filter((f) => cocok(f) && f.size <= ukuranMaksMb * 1024 * 1024);
    const diambil = sah.slice(0, Math.max(0, sisa));

    const lapor = (m: string) => (onTolak ? onTolak(m) : setGalatLokal(m));
    if (salahFormat.length) lapor(`Format berkas harus ${formatTampil}.`);
    else if (terlaluBesar.length) lapor(`Ukuran berkas maksimal ${ukuranMaksMb} MB.`);
    else if (sah.length > diambil.length) lapor(`Maksimal ${maks} berkas.`);
    else setGalatLokal(null);

    if (diambil.length) onChange([...berkas, ...diambil]);
  }

  function hapus(i: number) {
    setGalatLokal(null);
    onChange(berkas.filter((_, n) => n !== i));
  }

  function lepas(e: DragEvent) {
    e.preventDefault();
    setSeret(false);
    if (disabled || penuh) return;
    tambah(e.dataTransfer.files);
  }

  const hanyaGambar = jenis.every((j) => j.startsWith("image/"));
  const teksJudul =
    judul ?? (hanyaGambar ? "Seret foto ke sini atau pilih file" : "Seret berkas ke sini atau pilih file");
  const teksKeterangan =
    keterangan ??
    (berkas.length > 0
      ? `${sisa} slot tersisa · ${formatTampil} maks. ${ukuranMaksMb} MB`
      : `${formatTampil.replace("/", " atau ")}, maksimal ${ukuranMaksMb} MB`);

  const ringkasSeluler = berkas.length > 0;

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {label && (
        <label htmlFor={id} className="text-label-s text-fg">
          {label}
        </label>
      )}
      <div className="flex flex-wrap gap-3">
        {berkas.map((f, i) => (
          <Pratinjau key={`${f.name}-${f.size}-${f.lastModified}-${i}`} berkas={f} onHapus={() => hapus(i)} />
        ))}
        {!penuh && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setSeret(true);
            }}
            onDragLeave={() => setSeret(false)}
            onDrop={lepas}
            className={cn(
              "relative flex min-h-[145px] min-w-[220px] flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-6 text-center transition-colors",
              seret ? "border-line-focus bg-navy-50" : "border-line-strong bg-subtle",
              pesan && "border-brand",
              disabled ? "opacity-50" : "cursor-pointer hover:border-fg-tertiary",
              // Seluler (frame W08): setelah ada berkas, kotak tambah menjadi petak 100px "+ Tambah".
              ringkasSeluler &&
                "max-sm:size-[100px] max-sm:min-h-0 max-sm:min-w-0 max-sm:flex-none max-sm:gap-1 max-sm:rounded-md max-sm:border-solid max-sm:border-line max-sm:bg-white max-sm:p-2",
            )}
          >
            <span
              className={cn(
                "inline-flex size-12 items-center justify-center rounded-full bg-white text-fg",
                ringkasSeluler && "max-sm:hidden",
              )}
            >
              <IkonUpload className="size-5 stroke-[1.75]" aria-hidden />
            </span>
            {ringkasSeluler && (
              <Plus className="size-6 stroke-[1.75] text-fg-secondary sm:hidden" aria-hidden />
            )}
            <span
              className={cn(
                "text-label-m text-fg",
                ringkasSeluler && "max-sm:text-label-s max-sm:text-fg-secondary",
              )}
            >
              {ringkasSeluler ? (
                <>
                  <span className="sm:hidden">Tambah</span>
                  <span className="max-sm:hidden">{hanyaGambar ? "Tambah gambar" : "Tambah berkas"}</span>
                </>
              ) : berkas.length > 0 ? (
                hanyaGambar ? (
                  "Tambah gambar"
                ) : (
                  "Tambah berkas"
                )
              ) : (
                teksJudul
              )}
            </span>
            <span className={cn("text-body-s text-fg-secondary", ringkasSeluler && "max-sm:sr-only")}>
              {teksKeterangan}
            </span>
            <input
              ref={input}
              id={id}
              type="file"
              accept={daftarAccept}
              multiple={maks > 1}
              disabled={disabled}
              aria-invalid={!!pesan || undefined}
              aria-describedby={pesan ? `${id}-galat` : undefined}
              aria-label={label ? undefined : teksJudul}
              onChange={(e) => {
                if (e.target.files) tambah(e.target.files);
                e.target.value = "";
              }}
              className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
        )}
      </div>
      {pesan && (
        <p id={`${id}-galat`} className="flex items-center gap-1.5 text-body-s text-brand" role="alert">
          <AlertTriangle className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
          {pesan}
        </p>
      )}
    </div>
  );
}

function Pratinjau({ berkas, onHapus }: { berkas: File; onHapus: () => void }) {
  const gambar = berkas.type.startsWith("image/");
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!gambar) return;
    const u = URL.createObjectURL(berkas);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL objek harus dibuat dan dibersihkan di efek
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [berkas, gambar]);

  return (
    <div className="relative h-[120px] w-[160px] shrink-0 overflow-hidden rounded-md border border-line bg-muted max-sm:size-[100px]">
      {gambar ? (
        url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Pratinjau ${berkas.name}`} className="size-full object-cover" />
        )
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 bg-subtle px-3 text-center">
          <FileText className="size-6 stroke-[1.5] text-fg-tertiary" aria-hidden />
          <span className="line-clamp-2 text-label-s break-all text-fg">{berkas.name}</span>
        </div>
      )}
      <button
        type="button"
        onClick={onHapus}
        aria-label={`Hapus ${berkas.name}`}
        title="Hapus"
        className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-white text-fg shadow-float hover:bg-subtle"
      >
        <X className="size-4 stroke-2" aria-hidden />
      </button>
    </div>
  );
}
