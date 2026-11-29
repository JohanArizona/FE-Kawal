import { ArrowRight, Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Kotak cari (komponen "Search"). Mengirim GET ke /petisi?q=... tanpa JavaScript.
 * size="compact" untuk navigasi, size="hero" untuk Beranda (72px di desktop, 56px di seluler,
 * dengan tombol kirim bulat navy di kanan).
 */
export function SearchBox({
  size = "compact",
  tone = "on-white",
  defaultValue,
  placeholder = "Cari petisi",
  pertahankan,
  className,
}: {
  /** compact: navigasi 40px. halaman: kotak putih 48px di halaman Jelajah. hero: Beranda. */
  size?: "compact" | "halaman" | "hero";
  /** Filter lain yang ikut dikirim sebagai input tersembunyi, misalnya { status: "aktif" }. */
  pertahankan?: Record<string, string | undefined>;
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
          size === "hero" ? "left-4.5 size-5 sm:left-6" : "left-4 size-4",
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
          size === "compact" && "h-10 pr-3.5 pl-9 text-body-s",
          size === "halaman" &&
            "h-12 border border-line bg-white pr-4 pl-10 text-body-s text-fg placeholder:text-fg-tertiary",
          size === "hero" &&
            "h-14 pr-14 pl-12 text-body-m shadow-float sm:h-[72px] sm:pr-18 sm:pl-14 sm:text-body-l",
          tone === "on-brand"
            ? "bg-white/10 text-white placeholder:text-white"
            : size === "compact"
              ? "bg-subtle text-fg placeholder:text-fg-tertiary"
              : "bg-white text-fg placeholder:text-fg-tertiary",
        )}
      />
      {pertahankan &&
        Object.entries(pertahankan).map(([k, v]) =>
          v ? <input key={k} type="hidden" name={k} value={v} /> : null,
        )}
      {size === "hero" && (
        <button
          type="submit"
          aria-label="Cari"
          title="Cari"
          className="absolute top-1/2 right-2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-inverse text-white transition-colors hover:bg-navy-700 sm:right-2.5 sm:size-[52px]"
        >
          <ArrowRight className="size-[18px] stroke-2" aria-hidden />
        </button>
      )}
    </form>
  );
}
