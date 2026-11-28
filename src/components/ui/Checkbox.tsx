import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** Kotak centang (komponen "Checkbox"): kotak 20px radius 6, label Body M. */
export function Checkbox({
  label,
  className,
  ...rest
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-2.5 text-body-m text-fg", className)}>
      <span className="relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          type="checkbox"
          className="peer size-5 appearance-none rounded-sm border-[1.5px] border-line-strong bg-white checked:border-brand checked:bg-brand"
          {...rest}
        />
        <Check
          className="pointer-events-none absolute inset-0 m-auto size-3.5 stroke-[2.5] text-white opacity-0 peer-checked:opacity-100"
          aria-hidden
        />
      </span>
      <span>{label}</span>
    </label>
  );
}

/** Sakelar hidup/mati (komponen "Toggle"), dipakai di Pengaturan Notifikasi. */
export function Toggle({
  label,
  className,
  ...rest
}: Omit<ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-3", className)}>
      <input type="checkbox" role="switch" className="peer sr-only" {...rest} />
      <span className="relative h-6 w-11 rounded-full bg-line-strong transition-colors peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-focus after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
      <span className="sr-only">{label}</span>
    </label>
  );
}

/** Pilihan berbentuk kartu (komponen "Radio Card"). */
export function RadioCard({
  judul,
  keterangan,
  className,
  ...rest
}: Omit<ComponentProps<"input">, "type"> & { judul: string; keterangan?: string }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-md border border-line-strong bg-white p-4 transition-colors",
        "has-[:checked]:border-[1.5px] has-[:checked]:border-brand has-[:checked]:bg-brand-subtle",
        className,
      )}
    >
      <input
        type="radio"
        className="mt-0.5 size-5 shrink-0 appearance-none rounded-full border-[1.5px] border-line-strong bg-white checked:border-[6px] checked:border-brand"
        {...rest}
      />
      <span className="flex flex-col gap-1">
        <span className="text-label-m text-fg">{judul}</span>
        {keterangan && <span className="text-body-s text-fg-secondary">{keterangan}</span>}
      </span>
    </label>
  );
}
