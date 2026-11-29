"use client";

import { useId } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Kotak cari untuk menyaring daftar di halaman yang sama (panel Admin).
 * Tampilannya sama dengan <SearchBox size="compact">, tetapi tidak mengirim form ke /petisi.
 */
export function CariLokal({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (nilai: string) => void;
  placeholder: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 stroke-[1.75] text-fg-tertiary"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-full border border-line bg-white pr-4 pl-10 text-body-s text-fg outline-none placeholder:text-fg-tertiary focus:border-line-focus"
      />
    </div>
  );
}
