import Link from "next/link";
import { ImagePlus, PenLine, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui";

/** Kotak ajakan "Apa yang ingin kamu kawal hari ini" menuju /buat. */
export function TulisPetisi({ nama }: { nama: string }) {
  const depan = nama.split(/\s+/)[0];
  const aksi = [
    { label: "Tulis petisi", ikon: <PenLine /> },
    { label: "Tambah gambar", ikon: <ImagePlus /> },
    { label: "Cek petisi mirip", ikon: <Sparkles /> },
  ];
  return (
    <div className="rounded-lg border border-line bg-white p-4 sm:px-5">
      <div className="flex items-center gap-3">
        <Avatar nama={nama} className="size-10" />
        <Link
          href="/buat"
          className="flex h-11 flex-1 items-center rounded-full bg-subtle px-4 text-body-s text-fg-tertiary transition-colors hover:bg-muted"
        >
          <span className="hidden sm:inline">Apa yang ingin kamu kawal hari ini, {depan}?</span>
          <span className="sm:hidden">Apa yang ingin kamu kawal, {depan}?</span>
        </Link>
      </div>
      <div className="mt-3 hidden grid-cols-3 gap-1 sm:grid">
        {aksi.map((a) => (
          <Link
            key={a.label}
            href="/buat"
            className="flex h-9 items-center justify-center gap-1.5 rounded-md text-label-s text-fg hover:bg-subtle [&_svg]:size-4 [&_svg]:stroke-[1.75]"
          >
            {a.ikon}
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
