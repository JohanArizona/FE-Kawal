import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Landmark,
  PenLine,
  Sparkles,
  ThumbsUp,
  Users,
  Building2,
} from "lucide-react";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal, sisaHari, targetDukungan, waktuRelatif } from "@/lib/format";
import { Progress, Skeleton, StatusTag } from "@/components/ui";
import { TombolBagikan } from "@/components/petisi/TombolBagikan";

type Butir = components["schemas"]["ButirFeedWargaDto"];

/**
 * Satu kiriman linimasa Beranda Warga: kepala (ikon, judul peristiwa, waktu), kartu petisi
 * (status, judul, gambar, instansi, kemajuan), lalu baris aksi Dukung/Lihat, Bagikan, Tanya Asisten.
 * Nomor dan identitas pembuat tidak ditampilkan (BR-16).
 */
export function KirimanLinimasa({ butir }: { butir: Butir }) {
  const p = butir.petisi;
  const href = `/petisi/${p.nomor}`;
  const target = targetDukungan(p.jumlah_dukungan);
  const sisa = sisaHari(p.tanggal_tutup);
  const waktu = waktuRelatif(butir.waktu);

  const kepala: Record<string, { ikon: ReactNode; judul: string; sub: string; isi?: string }> = {
    petisi_baru: { ikon: <PenLine />, judul: `Petisi baru · ${p.kategori.nama}`, sub: waktu },
    ambang_10000: {
      ikon: <Landmark />,
      judul: "Petisi mencapai 10.000 dukungan",
      sub: `${waktu} · instansi wajib menjawab`,
      isi: `${p.instansi.nama} wajib menanggapi petisi ini paling lambat 30 hari sejak ambang tercapai.`,
    },
    tanggapan_terbit: {
      ikon: <Building2 />,
      judul: `${p.instansi.nama} menanggapi`,
      sub: `${waktu} · tanggapan resmi`,
    },
    perkembangan_didukung: {
      ikon: <Users />,
      judul: "Petisi yang Anda dukung terus bertambah",
      sub:
        p.jumlah_dukungan < 10_000
          ? `${waktu} · ${formatAngka(10_000 - p.jumlah_dukungan)} lagi menuju 10.000`
          : waktu,
    },
  };
  const k = kepala[butir.jenis] ?? { ikon: <PenLine />, judul: p.kategori.nama, sub: waktu };
  const tanggapan = butir.jenis === "tanggapan_terbit";

  const kanan =
    p.status === "aktif" && sisa
      ? `${sisa} hari lagi`
      : p.status === "ditanggapi" && tanggapan
        ? `Ditanggapi ${formatTanggal(butir.waktu)}`
        : null;

  return (
    <article className="rounded-lg border border-line bg-white px-4 pt-4 pb-2 sm:px-5 sm:pt-5">
      <header className="flex items-center gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-subtle text-fg [&_svg]:size-[18px] [&_svg]:stroke-[1.75]">
          {k.ikon}
        </span>
        <div className="min-w-0">
          <p className="text-label-m text-fg">{k.judul}</p>
          <p className="text-body-s text-fg-tertiary" suppressHydrationWarning>
            {k.sub}
          </p>
        </div>
      </header>

      {k.isi && <p className="mt-3.5 text-body-m text-fg">{k.isi}</p>}

      <div className="relative mt-3.5 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusTag status={p.status} />
          {p.dipertimbangkan_dpr && <StatusTag status="dipertimbangkan_dpr" />}
          {p.tanggal_aktif && (
            <span className="text-label-s text-fg-tertiary">Tayang {formatTanggal(p.tanggal_aktif)}</span>
          )}
        </div>
        <h3 className="text-h3 max-sm:text-h4">
          <Link href={href} className="after:absolute after:inset-0">
            {p.judul}
          </Link>
        </h3>
        {p.gambar_utama && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.gambar_utama}
            alt=""
            loading="lazy"
            className="aspect-[2/1] w-full rounded-md bg-muted object-cover"
          />
        )}
        <p className="text-body-s text-fg-secondary">
          {butir.jenis === "petisi_baru" ? `Kepada ${p.instansi.nama}` : p.instansi.nama}
        </p>
        <Progress
          value={p.jumlah_dukungan}
          max={target}
          className="h-1.5"
          label={`${formatAngka(p.jumlah_dukungan)} dari ${formatAngka(target)} dukungan`}
        />
        <div className="flex items-baseline justify-between gap-2">
          <p className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-number-m text-fg">{formatAngka(p.jumlah_dukungan)}</span>
            <span className="text-body-s text-fg-tertiary">dari {formatAngka(target)}</span>
          </p>
          {kanan && <span className="text-right text-body-s text-fg-secondary">{kanan}</span>}
        </div>
      </div>

      <div
        className={cn(
          "mt-3.5 grid gap-1 border-t border-line pt-2",
          tanggapan ? "grid-cols-2" : "grid-cols-3",
        )}
      >
        {tanggapan ? (
          <Aksi href={`${href}#tanggapan`} ikon={<ArrowRight />}>
            <span className="sm:hidden">Baca tanggapan</span>
            <span className="hidden sm:inline">Baca tanggapan lengkap</span>
          </Aksi>
        ) : butir.dukungan_saya ? (
          <span className={kelasAksi} aria-label="Anda sudah mendukung petisi ini">
            <CheckCircle2 aria-hidden />
            <span className="sm:hidden">Didukung</span>
            <span className="hidden sm:inline">Sudah didukung</span>
          </span>
        ) : p.status === "aktif" ? (
          // TODO(FE 2): ganti dengan <TombolDukung petisi profil /> dari src/components/petisi/TombolDukung.tsx.
          // TombolDukung butuh DetailPetisiDto; sementara menuju Detail Petisi tempat warga mendukung.
          <Aksi href={href} ikon={<ThumbsUp />}>
            Dukung
          </Aksi>
        ) : (
          <Aksi href={href} ikon={<ArrowRight />}>
            <span className="sm:hidden">Lihat</span>
            <span className="hidden sm:inline">Lihat petisi</span>
          </Aksi>
        )}
        <TombolBagikan nomor={p.nomor} judul={p.judul} className={kelasAksi} />
        {!tanggapan && (
          // TODO(FE 2): ganti dengan <TombolAsisten petisi varian="aksi" /> (OVL-03). Sementara menuju panel asisten di Detail Petisi.
          <Aksi href={`${href}#asisten`} ikon={<Sparkles />}>
            <span className="sm:hidden">Asisten</span>
            <span className="hidden sm:inline">Tanya Asisten</span>
          </Aksi>
        )}
      </div>
    </article>
  );
}

const kelasAksi =
  "flex h-9 items-center justify-center gap-1.5 rounded-md text-label-s text-fg transition-colors hover:bg-subtle [&_svg]:size-4 [&_svg]:stroke-[1.75]";

function Aksi({ href, ikon, children }: { href: string; ikon: ReactNode; children: ReactNode }) {
  return (
    <Link href={href} className={kelasAksi}>
      {ikon}
      {children}
    </Link>
  );
}

/** Kerangka satu kiriman saat memuat. */
export function KerangkaKiriman() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-white p-5" aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-1/2 rounded-full" />
          <Skeleton className="h-3 w-1/3 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-5 w-4/5 rounded-full" />
      <Skeleton className="aspect-[2/1] w-full" />
      <Skeleton className="h-1.5 w-full rounded-full" />
    </div>
  );
}
