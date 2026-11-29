"use client";

import { useState } from "react";
import { EyeOff, Flag, Pencil, Reply, ThumbsUp, Trash2 } from "lucide-react";
import { Avatar, Button, Modal } from "@/components/ui";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka } from "@/lib/format";
import { KotakKomentar } from "./KotakKomentar";

export type Komentar = components["schemas"]["KomentarBalasanDto"];

/** "2 jam lalu". Dihitung di peramban karena diskusi dimuat setelah halaman tampil. */
export function waktuKomentar(iso: string) {
  const menit = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (menit < 1) return "baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  return hari === 1 ? "kemarin" : `${hari} hari lalu`;
}

export type AksiKomentar = {
  /** null bila Guest: aksi apa pun membuka MOD-01. */
  bisaAksi: boolean;
  hanyaBaca: boolean;
  mintaMasuk: () => void;
  bermanfaat: (k: Komentar) => void;
  laporkan: (k: Komentar) => void;
  ubah: (k: Komentar, isi: string) => Promise<string | null>;
  hapus: (k: Komentar) => Promise<boolean>;
};

const tombolAksi =
  "inline-flex items-center gap-1.5 rounded-sm text-body-s text-fg-secondary transition-colors hover:text-fg disabled:opacity-50 [&_svg]:size-4 [&_svg]:stroke-[1.75]";

/**
 * Satu komentar atau balasan (komponen "Comment Item").
 * Varian: Default, Saya (Ubah/Hapus), Balasan, Disembunyikan, Dihapus, Membalas, Mengubah.
 */
export function ItemKomentar({
  k,
  aksi,
  onBalas,
  balasan,
}: {
  k: Komentar;
  aksi: AksiKomentar;
  /** Hanya untuk komentar utama (balasan satu tingkat). */
  onBalas?: () => void;
  balasan?: boolean;
}) {
  const [mengubah, setMengubah] = useState(false);
  const [galatUbah, setGalatUbah] = useState<string | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [menghapus, setMenghapus] = useState(false);

  if (k.status !== "tampil") {
    return (
      <p className="flex items-center gap-2.5 rounded-md bg-subtle px-4 py-3.5 text-body-s text-fg-secondary">
        <EyeOff className="size-4 shrink-0 stroke-[1.75]" aria-hidden />
        {k.keterangan ??
          (k.status === "dihapus"
            ? "Komentar ini telah dihapus penulis."
            : "Komentar ini disembunyikan Admin karena melanggar aturan diskusi.")}
      </p>
    );
  }

  const jaga = (fn: () => void) => () => (aksi.bisaAksi ? fn() : aksi.mintaMasuk());

  return (
    <article className="flex gap-3" aria-label={`Komentar ${k.penulis_nama}`}>
      <Avatar nama={k.penulis_nama} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-s text-fg-tertiary">
          <span className="text-label-m text-fg">{k.penulis_nama}</span>
          {k.label_pendukung && (
            <span className="rounded-full bg-brand-subtle px-2.5 py-0.5 text-label-s text-brand">
              Pendukung
            </span>
          )}
          <span>{k.penulis_provinsi}</span>
          <span aria-hidden>·</span>
          <time dateTime={k.dibuat_pada}>{waktuKomentar(k.dibuat_pada)}</time>
          {k.diubah_pada && <span>(diubah)</span>}
        </p>

        {mengubah ? (
          <KotakKomentar
            placeholder="Ubah komentar Anda"
            labelKirim="Simpan"
            awal={k.isi ?? ""}
            autoFocus
            galat={galatUbah}
            onBatal={() => {
              setMengubah(false);
              setGalatUbah(null);
            }}
            onKirim={async (isi) => {
              const g = await aksi.ubah(k, isi);
              setGalatUbah(g);
              if (!g) setMengubah(false);
              return !g;
            }}
          />
        ) : (
          <p className="text-body-m break-words whitespace-pre-line text-fg">{k.isi}</p>
        )}

        {!mengubah && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5">
            <button
              type="button"
              aria-pressed={!!k.sudah_bermanfaat}
              onClick={jaga(() => aksi.bermanfaat(k))}
              className={cn(tombolAksi, k.sudah_bermanfaat && "text-brand hover:text-brand-hover")}
            >
              <ThumbsUp className={cn(k.sudah_bermanfaat && "fill-brand-muted")} aria-hidden />
              Bermanfaat · {formatAngka(k.jumlah_bermanfaat)}
            </button>
            {!balasan && onBalas && !aksi.hanyaBaca && (
              <button type="button" onClick={jaga(onBalas)} className={tombolAksi}>
                <Reply aria-hidden /> Balas
              </button>
            )}
            {k.milik_saya ? (
              <>
                {k.dapat_diubah && !aksi.hanyaBaca && (
                  <button type="button" onClick={() => setMengubah(true)} className={tombolAksi}>
                    <Pencil aria-hidden /> Ubah
                  </button>
                )}
                <button type="button" onClick={() => setKonfirmasiHapus(true)} className={tombolAksi}>
                  <Trash2 aria-hidden /> Hapus
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={jaga(() => aksi.laporkan(k))}
                disabled={!!k.sudah_dilaporkan}
                className={tombolAksi}
              >
                <Flag aria-hidden /> {k.sudah_dilaporkan ? "Dilaporkan" : "Laporkan"}
              </button>
            )}
          </div>
        )}
      </div>

      <Modal
        open={konfirmasiHapus}
        onClose={() => !menghapus && setKonfirmasiHapus(false)}
        ikon={<Trash2 />}
        judul="Hapus komentar?"
        deskripsi="Komentar Anda dihapus dari diskusi. Balasan dari warga lain tetap tampil."
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setKonfirmasiHapus(false)} disabled={menghapus}>
              Batal
            </Button>
            <Button
              size="l"
              loading={menghapus}
              onClick={async () => {
                setMenghapus(true);
                const ok = await aksi.hapus(k);
                setMenghapus(false);
                if (ok) setKonfirmasiHapus(false);
              }}
            >
              Hapus komentar
            </Button>
          </div>
        }
      />
    </article>
  );
}
