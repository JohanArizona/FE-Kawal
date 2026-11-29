import { cn } from "@/lib/cn";

/** Lima segmen kemajuan pendukung awal (SCR-W09 dan SCR-W14). */
export function SegmenPendukung({ jumlah, minimal = 5 }: { jumlah: number; minimal?: number }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={minimal}
      aria-valuenow={Math.min(jumlah, minimal)}
      aria-label={`${jumlah} dari ${minimal} pendukung awal`}
      className="flex gap-1.5"
    >
      {Array.from({ length: minimal }, (_, i) => (
        <span key={i} className={cn("h-1 flex-1 rounded-full", i < jumlah ? "bg-brand" : "bg-muted")} />
      ))}
    </div>
  );
}

/** Token draf diambil dari akhir tautan_draf ("https://kawal.site/d/<token>"). */
export function tokenDariTautan(tautan: string | null | undefined) {
  if (!tautan) return null;
  try {
    return new URL(tautan, "https://kawal.site").pathname.split("/").filter(Boolean).pop() ?? null;
  } catch {
    return null;
  }
}
