"use client";

import { useState } from "react";
import type { components } from "@/lib/api/schema";
import { api } from "@/lib/api/client";
import { pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { PetitionCard } from "@/components/petisi/PetitionCard";
import { Button, useToast } from "@/components/ui";

type Ringkasan = components["schemas"]["RingkasanPetisiDto"];
type Query = { q?: string; category?: string; agency?: string; status?: string; sort?: string };

/**
 * Grid hasil pencarian. Desktop memakai <Pagination> (di halaman). Seluler memakai tombol
 * "Muat 12 petisi lagi" yang menambah halaman berikutnya ke daftar (frame Mobile SCR-G02).
 */
export function DaftarHasil({
  awal,
  total,
  halaman,
  ukuran,
  query,
}: {
  awal: Ringkasan[];
  total: number;
  halaman: number;
  ukuran: number;
  query: Query;
}) {
  const toast = useToast();
  const [tambahan, setTambahan] = useState<Ringkasan[]>([]);
  const [hal, setHal] = useState(halaman);
  const [memuat, setMemuat] = useState(false);
  const sisa = total - (halaman - 1) * ukuran - awal.length - tambahan.length;

  async function muatLagi() {
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/petitions", {
          params: { query: { ...query, page: hal + 1, per_page: ukuran } },
        }),
      );
      setTambahan((t) => [...t, ...res.data]);
      setHal((h) => h + 1);
    } catch (e) {
      toast(pesanGalatUmum(e), "error");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {[...awal, ...tambahan].map((p) => (
          <li key={p.nomor} className="flex min-w-0">
            <PetitionCard petisi={p} className="w-full" />
          </li>
        ))}
      </ul>
      {sisa > 0 && (
        <Button
          variant="outline"
          size="l"
          block
          className="mt-6 sm:hidden"
          loading={memuat}
          onClick={muatLagi}
        >
          Muat {Math.min(ukuran, sisa)} petisi lagi
        </Button>
      )}
    </>
  );
}
