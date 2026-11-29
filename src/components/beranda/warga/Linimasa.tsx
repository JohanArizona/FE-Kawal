"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { api } from "@/lib/api/client";
import { pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Button, EmptyState, useToast } from "@/components/ui";
import { FILTER_LINIMASA, type FilterLinimasa } from "./filter";
import { KerangkaKiriman, KirimanLinimasa } from "./KirimanLinimasa";

type Butir = components["schemas"]["ButirFeedWargaDto"];
const KOSONG: Record<FilterLinimasa, { judul: string; keterangan: string }> = {
  newest: {
    judul: "Linimasa masih sepi",
    keterangan: "Petisi baru dan perkembangan petisi yang Anda dukung akan tampil di sini.",
  },
  near_10000: {
    judul: "Belum ada petisi yang hampir 10.000",
    keterangan: "Petisi yang mendekati 10.000 dukungan akan tampil di sini.",
  },
  newly_responded: {
    judul: "Belum ada tanggapan baru",
    keterangan: "Tanggapan resmi instansi akan tampil di sini begitu terbit.",
  },
  new_petitions: {
    judul: "Belum ada petisi baru",
    keterangan: "Petisi yang baru tayang akan tampil di sini.",
  },
};

const LIMIT = 10;

/** Chip filter linimasa. Berbasis tautan supaya filter tersimpan di URL (/?filter=near_10000). */
export function ChipLinimasa({ aktif }: { aktif: FilterLinimasa }) {
  return (
    <nav
      aria-label="Saring linimasa"
      className="-mx-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-6 sm:mx-0 sm:px-0"
    >
      {FILTER_LINIMASA.map((f) => (
        <Link
          key={f.value}
          href={f.value === "newest" ? "/" : `/?filter=${f.value}`}
          scroll={false}
          aria-current={f.value === aktif ? "page" : undefined}
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-label-s whitespace-nowrap transition-colors",
            f.value === aktif
              ? "bg-inverse text-white"
              : "border border-line bg-white text-fg hover:border-line-strong",
          )}
        >
          {f.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Daftar kiriman linimasa dengan gulir tanpa akhir: halaman pertama dari server,
 * berikutnya dimuat 10 per halaman memakai kursor saat penanda di bawah terlihat (IntersectionObserver).
 */
export function Linimasa({
  filter,
  awal,
  kursorAwal,
}: {
  filter: FilterLinimasa;
  awal: Butir[];
  kursorAwal: string | null;
}) {
  const toast = useToast();
  const [butir, setButir] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);
  const penanda = useRef<HTMLDivElement>(null);
  const sedang = useRef(false);

  const muat = useCallback(async () => {
    if (!kursor || sedang.current) return;
    sedang.current = true;
    setMemuat(true);
    setGagal(false);
    try {
      const res = unwrap(
        await api.GET("/api/v1/me/feed", { params: { query: { filter, after: kursor, limit: LIMIT } } }),
      );
      setButir((b) => [...b, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      setGagal(true);
      toast(pesanGalatUmum(e), "error");
    } finally {
      sedang.current = false;
      setMemuat(false);
    }
  }, [filter, kursor, toast]);

  useEffect(() => {
    const el = penanda.current;
    if (!el || !kursor || gagal) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && muat(), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [kursor, gagal, muat]);

  if (butir.length === 0) {
    const k = KOSONG[filter];
    return (
      <div className="rounded-lg border border-line bg-white">
        <EmptyState
          judul={k.judul}
          keterangan={k.keterangan}
          aksi={
            filter === "newest" ? (
              <Button href="/petisi" variant="outline">
                Jelajahi petisi
              </Button>
            ) : (
              <Button href="/" variant="outline">
                Lihat semua kiriman
              </Button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {butir.map((b) => (
        <KirimanLinimasa key={`${b.jenis}-${b.petisi.nomor}-${b.waktu}`} butir={b} />
      ))}
      <div ref={penanda} aria-live="polite">
        {kursor ? (
          gagal ? (
            <div className="flex justify-center py-2">
              <Button variant="outline" iconLeft={<RotateCw />} onClick={muat}>
                Coba lagi
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <KerangkaKiriman />
              <p className="flex items-center gap-2 text-body-s text-fg-tertiary">
                <RotateCw className={cn("size-4 stroke-[1.75]", memuat && "animate-spin")} aria-hidden />
                Memuat petisi lainnya…
              </p>
            </div>
          )
        ) : (
          <p className="py-4 text-center text-body-s text-fg-tertiary">
            Anda sudah melihat semua kiriman terbaru.
          </p>
        )}
      </div>
    </div>
  );
}
