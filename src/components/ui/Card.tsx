import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Permukaan kartu dasar.
 * tone="putih" untuk kartu di atas latar abu, tone="abu" untuk kartu di atas latar putih
 * (contoh: Kartu dukungan di Detail Petisi memakai abu, radius 16, padding 28).
 */
export function Card({
  tone = "putih",
  className,
  ...rest
}: ComponentProps<"div"> & { tone?: "putih" | "abu" }) {
  return (
    <div
      className={cn("rounded-lg", tone === "putih" ? "border border-line bg-white" : "bg-subtle", className)}
      {...rest}
    />
  );
}
