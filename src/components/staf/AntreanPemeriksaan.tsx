"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Inbox } from "lucide-react";
import { Button, EmptyState, Select } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka } from "@/lib/format";
import { CariLokal } from "./CariLokal";
import { hariSejak, lamaMenunggu, nomorRingkas } from "./waktu";

type Butir = components["schemas"]["ButirAntreanDto"];

/**
 * SCR-A04 · Antrean Pemeriksaan (urut terlama, 20 per muatan dengan kursor).
 * Endpoint antrean belum mendukung pencarian dan filter, jadi keduanya bekerja di daftar yang sudah dimuat.
 */
export function AntreanPemeriksaan({ awal, kursorAwal }: { awal: Butir[]; kursorAwal: string | null }) {
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [q, setQ] = useState("");
  const [instansi, setInstansi] = useState("");

  const opsiInstansi = useMemo(() => {
    const peta = new Map(daftar.map((p) => [p.instansi.kode, p.instansi.nama]));
    return [...peta]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [daftar]);

  const tampil = daftar.filter((p) => {
    const cocokQ = !q || `${p.nomor} ${p.judul}`.toLowerCase().includes(q.toLowerCase().trim());
    return cocokQ && (!instansi || p.instansi.kode === instansi);
  });

  async function muatLagi() {
    if (!kursor) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/admin/reviews", { params: { query: { after: kursor, limit: 20 } } }),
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
      <div className="flex gap-3 max-sm:flex-col">
        <CariLokal
          value={q}
          onChange={setQ}
          placeholder="Cari nomor atau judul petisi"
          className="w-[340px] max-sm:w-full"
        />
        <Select
          label="Instansi"
          labelTersembunyi
          options={[{ value: "", label: "Semua instansi" }, ...opsiInstansi]}
          value={instansi}
          onChange={(e) => setInstansi(e.target.value)}
          className="w-[240px] max-sm:w-full"
        />
      </div>

      {tampil.length === 0 ? (
        <div className="rounded-lg bg-white">
          <EmptyState
            ikon={<Inbox />}
            judul={daftar.length === 0 ? "Antrean kosong" : "Tidak ada yang cocok"}
            keterangan={
              daftar.length === 0
                ? "Tidak ada petisi yang menunggu pemeriksaan."
                : "Ubah kata kunci atau pilihan instansi."
            }
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white">
          <table className="w-full text-left max-md:hidden">
            <thead className="border-b border-line text-label-s text-fg-secondary">
              <tr>
                <th scope="col" className="px-6 py-3.5 font-medium">
                  No.
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  Judul
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  Pendukung awal
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  Instansi tujuan
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  Umur antrean
                </th>
                <th scope="col" className="px-6 py-3.5">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tampil.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0 hover:bg-subtle">
                  <td className="px-6 py-4 text-body-s text-fg-tertiary">{nomorRingkas(p.nomor)}</td>
                  <td className="px-3 py-4 text-label-m text-fg">{p.judul}</td>
                  <td className="px-3 py-4 text-body-s text-fg-secondary">
                    {formatAngka(p.jumlah_pendukung_awal)}
                  </td>
                  <td className="px-3 py-4 text-body-s text-fg-secondary">{p.instansi.nama}</td>
                  <td
                    className={cn(
                      "px-3 py-4 text-body-s",
                      hariSejak(p.waktu_menunggu) >= 5 ? "text-brand" : "text-fg-secondary",
                    )}
                  >
                    {lamaMenunggu(p.waktu_menunggu)}
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/pemeriksaan/${p.id}`}
                      className="inline-flex items-center gap-1 text-label-s whitespace-nowrap text-brand hover:underline"
                    >
                      Periksa <ArrowRight className="size-3.5 stroke-[1.75]" aria-hidden />
                      <span className="sr-only">{p.judul}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="md:hidden">
            {tampil.map((p) => (
              <li key={p.id} className="border-b border-line last:border-0">
                <Link
                  href={`/admin/pemeriksaan/${p.id}`}
                  className="flex flex-col gap-1.5 p-4 hover:bg-subtle"
                >
                  <span className="flex justify-between gap-3 text-body-s text-fg-tertiary">
                    {nomorRingkas(p.nomor)}
                    <span className={hariSejak(p.waktu_menunggu) >= 5 ? "text-brand" : "text-fg-secondary"}>
                      {lamaMenunggu(p.waktu_menunggu)}
                    </span>
                  </span>
                  <span className="text-label-m text-fg">{p.judul}</span>
                  <span className="text-body-s text-fg-secondary">{p.instansi.nama}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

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
