import { cn } from "@/lib/cn";

/** Bilah kemajuan dukungan (komponen "Progress"). `value` 0 sampai `max`. */
export function Progress({
  value,
  max = 100,
  tone = "default",
  label,
  className,
}: {
  value: number;
  max?: number;
  tone?: "default" | "on-brand";
  /** Teks untuk pembaca layar, misalnya "9.874 dari 10.000 dukungan". */
  label?: string;
  className?: string;
}) {
  const persen = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-label={label}
      className={cn(
        "h-1 w-full overflow-hidden rounded-full",
        tone === "default" ? "bg-muted" : "bg-white/28",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full transition-[width]", tone === "default" ? "bg-brand" : "bg-white")}
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
