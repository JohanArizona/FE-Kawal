import { cn } from "@/lib/cn";

/** Lingkaran inisial (komponen "Avatar"). "Rani Saraswati" -> "RS". */
export function Avatar({ nama, className }: { nama: string; className?: string }) {
  const inisial = nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-label-s text-brand",
        className,
      )}
    >
      {inisial}
    </span>
  );
}
