import Link from "next/link";
import { Info } from "lucide-react";
import { buttonClass, StatusTag } from "@/components/ui";
import type { components } from "@/lib/api/schema";
import { formatAngka, formatTanggal, sisaHari } from "@/lib/format";
import { GambarPetisi } from "./GambarPetisi";

type PetisiSaya = components["schemas"]["PetisiSayaDto"];

function tanggalStatus(p: PetisiSaya) {
  if (p.status === "draf") return `Dibuat ${formatTanggal(p.dibuat_pada)}`;
  if (p.status === "menunggu_pemeriksaan") return `Dibuat ${formatTanggal(p.dibuat_pada)}`;
  if (p.status === "ditolak") return "Tidak tayang";
  return p.tanggal_aktif ? `Tayang ${formatTanggal(p.tanggal_aktif)}` : "";
}

function ringkasan(p: PetisiSaya) {
  if (p.status === "draf") return `${p.jumlah_pendukung_awal} dari 5 pendukung awal`;
  if (p.status === "menunggu_pemeriksaan")
    return `${p.jumlah_pendukung_awal} pendukung awal terkumpul · menunggu Admin`;
  if (p.status === "ditolak") return null;
  const sisa = p.status === "aktif" ? sisaHari(p.tanggal_tutup) : null;
  return `${formatAngka(p.jumlah_dukungan)} dukungan${sisa !== null ? ` · ${sisa} hari lagi` : ""}`;
}

/** Satu kartu di SCR-W10 · Petisi Saya. */
export function KartuPetisiSaya({ petisi: p }: { petisi: PetisiSaya }) {
  const aksi =
    p.status === "draf"
      ? { href: `/saya/petisi/${p.id}/pendukung-awal`, label: "Bagikan tautan" }
      : p.status === "menunggu_pemeriksaan"
        ? { href: `/saya/petisi/${p.id}/pendukung-awal`, label: "Lihat status" }
        : p.status === "ditolak"
          ? { href: "/info/aturan", label: "Baca aturan pemuatan" }
          : { href: `/petisi/${p.nomor}`, label: "Lihat petisi" };
  const r = ringkasan(p);

  return (
    <article className="flex items-center gap-4 rounded-lg bg-white p-4 max-sm:flex-col max-sm:items-stretch">
      <GambarPetisi src={p.gambar_utama} className="h-16 w-[86px] max-sm:hidden" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-2 text-body-s text-fg-tertiary">
          <StatusTag status={p.status} />
          {p.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
          {tanggalStatus(p)}
        </p>
        <h2 className="text-label-m text-fg">{p.judul}</h2>
        {r && <p className="text-body-s text-fg-secondary">{r}</p>}
        {p.status === "ditolak" && p.penolakan && (
          <div className="mt-1 flex items-start gap-2 rounded-md bg-subtle p-3 text-body-s text-fg-secondary">
            <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
            <p>
              Alasan: {p.penolakan.alasan_teks.join(", ")}.{p.penolakan.catatan && ` ${p.penolakan.catatan}`}
            </p>
          </div>
        )}
      </div>
      <Link href={aksi.href} className={buttonClass({ variant: "outline", className: "max-sm:w-full" })}>
        {aksi.label}
      </Link>
    </article>
  );
}
