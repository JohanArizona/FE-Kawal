import type { ReactNode } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Kotak pesan di dalam form (bukan toast), misalnya NIK sudah terdaftar dengan tautan Masuk.
 * nada="galat" merah muda, nada="info" abu.
 */
export function Peringatan({
  nada = "galat",
  children,
  className,
}: {
  nada?: "galat" | "info";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={nada === "galat" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-md p-3.5 text-body-s [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
        nada === "galat"
          ? "border border-brand-muted bg-brand-subtle text-brand-hover"
          : "bg-subtle text-fg-secondary",
        className,
      )}
    >
      {nada === "galat" ? <AlertTriangle aria-hidden /> : <Info aria-hidden />}
      <div className="flex-1">{children}</div>
    </div>
  );
}
