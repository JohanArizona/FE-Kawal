"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, RotateCw } from "lucide-react";
import { pesanGalatUmum } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

/**
 * Keadaan galat saat data bagian halaman gagal dimuat dari server.
 * Menampilkan "Terjadi kesalahan. Coba lagi. Kode {id_permintaan}." dan tombol Coba lagi.
 * Terima `idPermintaan` (bukan objek galat) supaya bisa dikirim dari Server Component.
 *
 *   } catch (e) {
 *     return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
 *   }
 */
export function GalatMuat({ idPermintaan, className }: { idPermintaan?: string | null; className?: string }) {
  const router = useRouter();
  const pesan = pesanGalatUmum(idPermintaan ? { idPermintaan } : null);
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-4 rounded-lg border border-line bg-white p-6 sm:flex-row sm:items-center",
        className,
      )}
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-brand">
        <AlertTriangle className="size-5 stroke-[1.75]" aria-hidden />
      </span>
      <p className="flex-1 text-body-m text-fg">{pesan}</p>
      <Button variant="outline" iconLeft={<RotateCw />} onClick={() => router.refresh()}>
        Coba lagi
      </Button>
    </div>
  );
}
