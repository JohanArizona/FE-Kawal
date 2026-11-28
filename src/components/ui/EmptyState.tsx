import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

/** Keadaan kosong (komponen "Empty State"): ikon 64px, judul H3, keterangan, satu aksi. */
export function EmptyState({
  judul,
  keterangan,
  ikon = <Inbox />,
  aksi,
}: {
  judul: string;
  keterangan?: ReactNode;
  ikon?: ReactNode;
  aksi?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col items-center gap-4 px-6 py-14 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-subtle text-fg-tertiary [&_svg]:size-7 [&_svg]:stroke-[1.75]">
        {ikon}
      </span>
      <h2 className="text-h3">{judul}</h2>
      {keterangan && <p className="text-body-m text-fg-secondary">{keterangan}</p>}
      {aksi}
    </div>
  );
}
