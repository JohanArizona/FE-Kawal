import { cn } from "@/lib/cn";

/** Angka besar dan keterangan (komponen "Stat"), dipakai di hero Beranda. */
export function Stat({
  angka,
  keterangan,
  theme = "on-white",
}: {
  angka: string;
  keterangan: string;
  theme?: "on-white" | "on-brand";
}) {
  return (
    <div className="flex flex-col gap-2">
      <span
        className={cn("text-number-l max-sm:text-m-number", theme === "on-brand" ? "text-white" : "text-fg")}
      >
        {angka}
      </span>
      <span className={cn("text-body-s", theme === "on-brand" ? "text-brand-muted" : "text-fg-secondary")}>
        {keterangan}
      </span>
    </div>
  );
}
