import { Construction } from "lucide-react";

/**
 * Penanda halaman yang rutenya sudah ada tapi isinya belum dikerjakan.
 * Ganti seluruh isi page.tsx saat mulai mengerjakan layar ini.
 */
export function Placeholder({
  kode,
  judul,
  pemilik,
  catatan,
}: {
  kode: string;
  judul: string;
  pemilik: "FE 1" | "FE 2";
  catatan?: string;
}) {
  return (
    <section className="kontainer py-16">
      <div className="mx-auto flex max-w-[560px] flex-col items-center gap-4 rounded-lg border border-dashed border-line-strong p-10 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-subtle text-fg-tertiary">
          <Construction className="size-6 stroke-[1.75]" aria-hidden />
        </span>
        <p className="text-eyebrow text-fg-tertiary uppercase">
          {kode} · dikerjakan {pemilik}
        </p>
        <h1 className="text-h2">{judul}</h1>
        <p className="text-body-m text-fg-secondary">
          {catatan ?? "Rute sudah siap. Isi halaman ini mengikuti frame dengan kode yang sama di Figma."}
        </p>
      </div>
    </section>
  );
}
