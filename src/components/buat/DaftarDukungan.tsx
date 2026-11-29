"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, StatusTag, Toggle, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { formatAngka, formatTanggal } from "@/lib/format";
import { GambarPetisi } from "./GambarPetisi";

type Butir = components["schemas"]["ButirDukunganSayaDto"];

/** SCR-W11 · daftar dukungan berkursor dengan sakelar terima kabar (PATCH /me/supports/{petition_id}). */
export function DaftarDukungan({ awal, kursorAwal }: { awal: Butir[]; kursorAwal: string | null }) {
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [menyimpan, setMenyimpan] = useState<string | null>(null);

  async function ubahKabar(b: Butir, nyala: boolean) {
    setMenyimpan(b.petisi_id);
    // Optimis: tampilkan dulu, kembalikan bila gagal.
    setDaftar((d) => d.map((x) => (x.petisi_id === b.petisi_id ? { ...x, terima_kabar: nyala } : x)));
    try {
      unwrap(
        await api.PATCH("/api/v1/me/supports/{petition_id}", {
          params: { path: { petition_id: b.petisi_id } },
          body: { terima_kabar: nyala },
        }),
      );
      toast(nyala ? "Anda akan menerima kabar petisi ini" : "Kabar petisi ini dimatikan");
    } catch (e) {
      setDaftar((d) => d.map((x) => (x.petisi_id === b.petisi_id ? { ...x, terima_kabar: !nyala } : x)));
      galatUmum(e);
    } finally {
      setMenyimpan(null);
    }
  }

  async function muatLagi() {
    if (!kursor) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/me/supports", { params: { query: { after: kursor, limit: 20 } } }),
      );
      setDaftar((d) => [...d, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      galatUmum(e);
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <ul className="flex flex-col">
        {daftar.map((b) => (
          <li
            key={b.petisi_id}
            className="flex items-center gap-4 border-b border-line py-4 max-sm:flex-wrap"
          >
            <GambarPetisi src={b.petisi.gambar_utama} className="h-[52px] w-[68px] max-sm:hidden" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link href={`/petisi/${b.petisi.nomor}`} className="text-label-m text-fg hover:underline">
                {b.petisi.judul}
              </Link>
              <p className="text-body-s text-fg-secondary">
                {b.petisi.instansi.nama} · {formatAngka(b.petisi.jumlah_dukungan)} dukungan
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 max-sm:w-full max-sm:flex-row max-sm:items-center max-sm:justify-between">
              <StatusTag status={b.petisi.status} />
              <p className="text-body-s text-fg-secondary">Anda dukung {formatTanggal(b.tanggal_dukungan)}</p>
              <div className="flex items-center gap-2 text-body-s text-fg-secondary max-sm:w-full max-sm:justify-end">
                <span aria-hidden>Terima kabar</span>
                <Toggle
                  label={`Terima kabar petisi ${b.petisi.judul}`}
                  checked={b.terima_kabar}
                  disabled={menyimpan === b.petisi_id}
                  onChange={(e) => ubahKabar(b, e.target.checked)}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      {kursor && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={muatLagi} loading={memuat}>
            Muat lebih banyak
          </Button>
        </div>
      )}
    </>
  );
}
