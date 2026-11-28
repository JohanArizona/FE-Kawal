import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** Langkah pendaftaran (komponen "Stepper"). `aktif` dimulai dari 1. */
export function Stepper({ langkah, aktif }: { langkah: string[]; aktif: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Langkah pendaftaran">
      {langkah.map((l, i) => {
        const n = i + 1;
        const selesai = n < aktif;
        const kini = n === aktif;
        return (
          <li key={l} className="flex flex-1 items-center gap-2" aria-current={kini ? "step" : undefined}>
            <span
              className={cn(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-label-s",
                selesai && "bg-brand text-white",
                kini && "bg-inverse text-white",
                !selesai && !kini && "bg-muted text-fg-secondary",
              )}
            >
              {selesai ? <Check className="size-4 stroke-[2]" aria-hidden /> : n}
            </span>
            <span className={cn("text-label-s max-sm:sr-only", kini ? "text-fg" : "text-fg-secondary")}>
              {l}
            </span>
            {n < langkah.length && <span aria-hidden className="h-px flex-1 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}
