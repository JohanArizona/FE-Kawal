"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { AlertTriangle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Isian form sesuai komponen "Field" di Figma: label 13, kotak 48px radius 10, bantuan 14.
 * Saat `error` diisi, garis menjadi merah 1.5px dan bantuan diganti pesan galat.
 *
 *   <Input label="Email" name="email" type="email" placeholder="nama@email.com"
 *          bantuan="Kode masuk dikirim ke email ini." error={galat.email} />
 *   <Select label="Kategori" name="kategori" options={[{ value: "pendidikan", label: "Pendidikan" }]} />
 *   <Textarea label="Isi petisi" name="isi" maxLength={3000} />
 */

type FieldShellProps = {
  label: string;
  bantuan?: ReactNode;
  error?: string;
  /** Sembunyikan label secara visual tapi tetap terbaca pembaca layar. */
  labelTersembunyi?: boolean;
  className?: string;
};

function Shell({
  id,
  label,
  bantuan,
  error,
  labelTersembunyi,
  className,
  children,
}: FieldShellProps & { id: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className={cn("text-label-s text-fg", labelTersembunyi && "sr-only")}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-bantuan`} className="flex items-center gap-1.5 text-body-s text-brand">
          <AlertTriangle className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
          {error}
        </p>
      ) : bantuan ? (
        <p id={`${id}-bantuan`} className="text-body-s text-fg-secondary">
          {bantuan}
        </p>
      ) : null}
    </div>
  );
}

const kotak = (error?: string) =>
  cn(
    "w-full rounded-md bg-white text-body-m text-fg placeholder:text-fg-tertiary outline-none transition-colors",
    "focus:border-line-focus disabled:bg-subtle disabled:text-fg-tertiary",
    error ? "border-[1.5px] border-brand" : "border border-line-strong",
  );

export function Input({
  label,
  bantuan,
  error,
  labelTersembunyi,
  className,
  id,
  ...rest
}: FieldShellProps & Omit<ComponentProps<"input">, "className">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Shell id={fid} {...{ label, bantuan, error, labelTersembunyi, className }}>
      <input
        id={fid}
        aria-invalid={!!error || undefined}
        aria-describedby={error || bantuan ? `${fid}-bantuan` : undefined}
        className={cn(kotak(error), "h-12 px-3.5")}
        {...rest}
      />
    </Shell>
  );
}

export function Select({
  label,
  bantuan,
  error,
  labelTersembunyi,
  className,
  id,
  options,
  placeholder,
  ...rest
}: FieldShellProps &
  Omit<ComponentProps<"select">, "className"> & {
    options: { value: string; label: string }[];
    placeholder?: string;
  }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Shell id={fid} {...{ label, bantuan, error, labelTersembunyi, className }}>
      <div className="relative">
        <select
          id={fid}
          aria-invalid={!!error || undefined}
          aria-describedby={error || bantuan ? `${fid}-bantuan` : undefined}
          className={cn(kotak(error), "h-12 appearance-none pr-10 pl-3.5")}
          defaultValue={rest.value === undefined && rest.defaultValue === undefined ? "" : undefined}
          {...rest}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3.5 size-[18px] -translate-y-1/2 stroke-[1.75] text-fg-tertiary"
          aria-hidden
        />
      </div>
    </Shell>
  );
}

export function Textarea({
  label,
  bantuan,
  error,
  labelTersembunyi,
  className,
  id,
  maxLength,
  onChange,
  penghitung,
  ...rest
}: FieldShellProps &
  Omit<ComponentProps<"textarea">, "className"> & {
    /** Teks penghitung kustom, misalnya (n) => `${n} karakter · minimal 300`. Menggantikan "n / maks". */
    penghitung?: (panjang: number) => ReactNode;
  }) {
  const auto = useId();
  const fid = id ?? auto;
  const [panjangLokal, setPanjang] = useState(String(rest.value ?? rest.defaultValue ?? "").length);
  // Untuk komponen terkendali, hitung langsung dari value supaya selalu sinkron.
  const panjang = rest.value !== undefined ? String(rest.value).length : panjangLokal;
  return (
    <Shell id={fid} {...{ label, bantuan, error, labelTersembunyi, className }}>
      <div className={cn(kotak(error), "flex flex-col gap-2.5 px-3.5 py-3 focus-within:border-line-focus")}>
        <textarea
          id={fid}
          aria-invalid={!!error || undefined}
          aria-describedby={error || bantuan ? `${fid}-bantuan` : undefined}
          maxLength={maxLength}
          rows={5}
          className="min-h-24 w-full resize-y bg-transparent outline-none placeholder:text-fg-tertiary"
          onChange={(e) => {
            setPanjang(e.target.value.length);
            onChange?.(e);
          }}
          {...rest}
        />
        {penghitung ? (
          <span className="self-end text-body-s text-fg-tertiary" aria-live="polite">
            {penghitung(panjang)}
          </span>
        ) : maxLength ? (
          <span className="text-body-s text-fg-tertiary" aria-live="polite">
            {panjang.toLocaleString("id-ID")} / {maxLength.toLocaleString("id-ID")}
          </span>
        ) : null}
      </div>
    </Shell>
  );
}
