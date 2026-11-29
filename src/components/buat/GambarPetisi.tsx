import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Gambar kecil petisi pada daftar. Sumber berupa path relatif /api/v1/files/{id} yang dilayani lewat rewrites,
 * jadi dipakai apa adanya. Tanpa gambar tampil kotak abu dengan ikon.
 */
export function GambarPetisi({ src, className }: { src?: string | null; className?: string }) {
  if (!src) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-muted text-fg-tertiary",
          className,
        )}
      >
        <ImageIcon className="size-5 stroke-[1.75]" />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- berkas API lewat rewrites, ukuran sudah kecil
  return <img src={src} alt="" className={cn("shrink-0 rounded-md object-cover", className)} />;
}
