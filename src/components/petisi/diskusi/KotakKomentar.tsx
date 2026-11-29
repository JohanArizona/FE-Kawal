"use client";

import { useId, useState } from "react";
import { Button, Checkbox } from "@/components/ui";
import { cn } from "@/lib/cn";

const MIN = 5;
const MAKS = 1000;

/**
 * Kotak tulis komentar, balasan, atau ubahan (Comment Item varian Membalas/Mengubah).
 * Tombol kirim nonaktif di bawah 5 karakter (setelah dirapikan). Teks polos.
 */
export function KotakKomentar({
  placeholder,
  labelKirim,
  awal = "",
  denganLabelPendukung,
  autoFocus,
  onKirim,
  onBatal,
  galat,
}: {
  placeholder: string;
  labelKirim: string;
  awal?: string;
  /** Tampilkan centang "Tampilkan label Pendukung" (hanya komentar baru). */
  denganLabelPendukung?: boolean;
  autoFocus?: boolean;
  onKirim: (isi: string, labelPendukung: boolean) => Promise<boolean>;
  onBatal?: () => void;
  galat?: string | null;
}) {
  const id = useId();
  const [isi, setIsi] = useState(awal);
  const [label, setLabel] = useState(true);
  const [mengirim, setMengirim] = useState(false);
  const panjang = isi.trim().length;

  async function kirim() {
    if (panjang < MIN || panjang > MAKS || mengirim) return;
    setMengirim(true);
    const berhasil = await onKirim(isi.trim(), denganLabelPendukung ? label : false);
    setMengirim(false);
    if (berhasil) setIsi("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          "flex flex-col gap-2 rounded-lg bg-subtle px-4 py-3.5 focus-within:outline-2 focus-within:outline-line-focus",
          galat && "outline-[1.5px] outline-brand",
        )}
      >
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <textarea
          id={id}
          value={isi}
          maxLength={MAKS}
          rows={3}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-invalid={!!galat || undefined}
          aria-describedby={`${id}-hitung${galat ? ` ${id}-galat` : ""}`}
          onChange={(e) => setIsi(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) kirim();
          }}
          className="min-h-16 w-full resize-y bg-transparent text-body-m text-fg outline-none placeholder:text-fg-tertiary"
        />
        <span id={`${id}-hitung`} className="self-end text-body-s text-fg-tertiary" aria-live="polite">
          {isi.length.toLocaleString("id-ID")} / {MAKS.toLocaleString("id-ID")}
        </span>
      </div>
      {galat && (
        <p id={`${id}-galat`} role="alert" className="text-body-s text-brand">
          {galat}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {denganLabelPendukung ? (
          <Checkbox
            checked={label}
            onChange={(e) => setLabel(e.target.checked)}
            label="Tampilkan label Pendukung"
          />
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {onBatal && (
            <Button variant="ghost" onClick={onBatal} disabled={mengirim}>
              Batal
            </Button>
          )}
          <Button onClick={kirim} loading={mengirim} disabled={panjang < MIN || panjang > MAKS}>
            {labelKirim}
          </Button>
        </div>
      </div>
    </div>
  );
}
