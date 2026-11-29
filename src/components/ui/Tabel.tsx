import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Tabel data sederhana (contoh di SCR-A04 Antrean Pemeriksaan): kartu putih radius 16,
 * kepala kolom abu kecil, baris dipisah garis tipis. Di bawah 768px berubah menjadi daftar kartu
 * dengan label kolom di kiri setiap nilai.
 *
 *   <Tabel
 *     kolom={[{ kunci: "nomor", label: "No.", lebar: "120px" }, { kunci: "judul", label: "Judul" }]}
 *     baris={data.map((p) => ({ id: p.id, nomor: p.nomor, judul: <b>{p.judul}</b> }))}
 *     kosong={<EmptyState judul="Antrean kosong" />}
 *   />
 *
 * Kolom dengan label kosong ("") dipakai untuk aksi, tampil tanpa label di seluler.
 * Isi `id` pada baris supaya kunci React stabil.
 */
export type KolomTabel = {
  kunci: string;
  label: string;
  /** Lebar CSS kolom di desktop, misalnya "120px" atau "30%". */
  lebar?: string;
  /** Rata kanan untuk angka atau aksi. */
  rata?: "kiri" | "kanan";
};

export type BarisTabel = { id?: string | number } & Record<string, ReactNode>;

export function Tabel({
  kolom,
  baris,
  kosong,
  label,
  className,
}: {
  kolom: KolomTabel[];
  baris: BarisTabel[];
  kosong?: ReactNode;
  /** Keterangan tabel untuk pembaca layar. */
  label?: string;
  className?: string;
}) {
  if (baris.length === 0) {
    return (
      <div className={cn("rounded-lg border border-line bg-white", className)}>
        {kosong ?? <p className="px-6 py-10 text-center text-body-s text-fg-secondary">Belum ada data.</p>}
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Desktop dan tablet */}
      <div className="hidden overflow-hidden rounded-lg border border-line bg-white md:block">
        <table className="w-full table-fixed border-collapse text-left">
          {label && <caption className="sr-only">{label}</caption>}
          <colgroup>
            {kolom.map((k) => (
              <col key={k.kunci} style={k.lebar ? { width: k.lebar } : undefined} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-line">
              {kolom.map((k) => (
                <th
                  key={k.kunci}
                  scope="col"
                  className={cn(
                    "px-4 py-3.5 text-label-s text-fg-secondary first:pl-6 last:pr-6",
                    k.rata === "kanan" && "text-right",
                  )}
                >
                  {k.label || <span className="sr-only">Aksi</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {baris.map((b, i) => (
              <tr key={b.id ?? i} className="border-b border-line last:border-b-0">
                {kolom.map((k) => (
                  <td
                    key={k.kunci}
                    className={cn(
                      "px-4 py-3.5 align-middle text-body-s text-fg-secondary first:pl-6 last:pr-6",
                      k.rata === "kanan" && "text-right",
                    )}
                  >
                    {b[k.kunci]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Seluler: daftar kartu */}
      <ul className="flex flex-col gap-3 md:hidden" aria-label={label}>
        {baris.map((b, i) => (
          <li key={b.id ?? i} className="rounded-lg border border-line bg-white p-4">
            <dl className="flex flex-col gap-2.5">
              {kolom.map((k) =>
                k.label ? (
                  <div key={k.kunci} className="grid grid-cols-[112px_1fr] items-start gap-3">
                    <dt className="text-label-s text-fg-tertiary">{k.label}</dt>
                    <dd className="min-w-0 text-body-s text-fg-secondary">{b[k.kunci]}</dd>
                  </div>
                ) : (
                  <div key={k.kunci} className="border-t border-line pt-3">
                    <dt className="sr-only">Aksi</dt>
                    <dd>{b[k.kunci]}</dd>
                  </div>
                ),
              )}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
