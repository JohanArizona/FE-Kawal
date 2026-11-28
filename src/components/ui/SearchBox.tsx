import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Kotak cari (komponen "Search"). Mengirim GET ke /petisi?q=... tanpa JavaScript.
 * size="compact" untuk navigasi, size="hero" untuk Beranda.
 */
export function SearchBox({
  size = "compact",
  tone = "on-white",
  defaultValue,
  placeholder = "Cari petisi",
  className,
}: {
  size?: "compact" | "hero";
  tone?: "on-white" | "on-brand";
  defaultValue?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <form action="/petisi" role="search" className={cn("relative", className)}>
      <label htmlFor={`cari-${size}`} className="sr-only">
        Cari petisi
      </label>
      <Search
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 stroke-[1.75]",
          size === "compact" ? "left-3.5 size-4" : "left-5 size-5",
          tone === "on-brand" ? "text-white" : "text-fg-tertiary",
        )}
      />
      <input
        id={`cari-${size}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-full outline-none",
          size === "compact" ? "h-10 pr-3.5 pl-9 text-body-s" : "h-16 pr-6 pl-13 text-body-l shadow-float",
          tone === "on-brand"
            ? "bg-white/10 text-white placeholder:text-white"
            : size === "compact"
              ? "bg-subtle text-fg placeholder:text-fg-tertiary"
              : "bg-white text-fg placeholder:text-fg-tertiary",
        )}
      />
    </form>
  );
}
