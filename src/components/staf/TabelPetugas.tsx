"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Button, buttonClass, EmptyState, Modal, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";

type Petugas = components["schemas"]["ButirPetugasAdminDto"];

const STATUS_AKUN: Record<string, { label: string; kelas: string }> = {
  aktif: { label: "Aktif", kelas: "bg-success-subtle text-success" },
  belum_aktif: { label: "Menunggu aktivasi", kelas: "bg-warning-subtle text-warning-strong" },
  nonaktif: { label: "Nonaktif", kelas: "bg-subtle text-fg-secondary" },
};

export function TagStatusAkun({ status }: { status: string }) {
  const s = STATUS_AKUN[status] ?? { label: status, kelas: "bg-subtle text-fg-secondary" };
  return (
    <span
      className={cn(
        "inline-flex h-[26px] items-center rounded-full px-2.5 text-label-s whitespace-nowrap",
        s.kelas,
      )}
    >
      {s.label}
    </span>
  );
}

/**
 * SCR-A07 · Kelola Akun Petugas: Ubah, Nonaktifkan (dengan konfirmasi), Aktifkan, Kirim ulang undangan.
 */
export function TabelPetugas({ awal }: { awal: Petugas[] }) {
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [nonaktifkan, setNonaktifkan] = useState<Petugas | null>(null);
  const [proses, setProses] = useState<string | null>(null);

  async function ubahStatus(p: Petugas, status: "aktif" | "nonaktif") {
    setProses(p.id);
    try {
      const hasil = unwrap(
        await api.PATCH("/api/v1/admin/officers/{id}", { params: { path: { id: p.id } }, body: { status } }),
      );
      setDaftar((d) => d.map((x) => (x.id === p.id ? hasil : x)));
      toast(status === "nonaktif" ? "Akun petugas dinonaktifkan" : "Akun petugas diaktifkan kembali");
      setNonaktifkan(null);
    } catch (e) {
      galatUmum(e);
    } finally {
      setProses(null);
    }
  }

  async function kirimUlang(p: Petugas) {
    setProses(p.id);
    try {
      unwrap(await api.POST("/api/v1/admin/officers/{id}/invitation", { params: { path: { id: p.id } } }));
      toast("Undangan aktivasi dikirim ulang");
    } catch (e) {
      if (e instanceof ApiError && e.kode === "TRANSISI_TIDAK_SAH") toast("Akun ini sudah aktif.", "info");
      else galatUmum(e);
    } finally {
      setProses(null);
    }
  }

  if (daftar.length === 0) {
    return (
      <div className="rounded-lg bg-white">
        <EmptyState
          judul="Belum ada akun petugas"
          keterangan="Undang petugas instansi untuk menanggapi petisi."
          aksi={<Button href="/admin/petugas/baru">Tambah petugas</Button>}
        />
      </div>
    );
  }

  function aksi(p: Petugas) {
    return (
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/petugas/${p.id}`} className={buttonClass({ variant: "outline" })}>
          Ubah<span className="sr-only"> {p.nama}</span>
        </Link>
        {p.status === "aktif" && (
          <Button variant="outline" onClick={() => setNonaktifkan(p)} disabled={proses === p.id}>
            Nonaktifkan
          </Button>
        )}
        {p.status === "belum_aktif" && (
          <Button variant="outline" onClick={() => kirimUlang(p)} loading={proses === p.id}>
            Kirim ulang undangan
          </Button>
        )}
        {p.status === "nonaktif" && (
          <Button variant="ghost" onClick={() => ubahStatus(p, "aktif")} loading={proses === p.id}>
            Aktifkan
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-white">
        <table className="w-full text-left max-lg:hidden">
          <thead className="border-b border-line text-label-s text-fg-secondary">
            <tr>
              {["Nama", "Instansi", "Status", "Aksi"].map((h, i) => (
                <th key={h} scope="col" className={cn("py-3.5 font-medium", i === 0 ? "px-6" : "px-3")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daftar.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar nama={p.nama} />
                    <div className="flex min-w-0 flex-col">
                      <span className="text-label-m text-fg">{p.nama}</span>
                      <span className="truncate text-body-s text-fg-secondary">{p.email}</span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-body-s text-fg-secondary">{p.instansi.nama}</td>
                <td className="px-3 py-3.5">
                  <TagStatusAkun status={p.status} />
                </td>
                <td className="px-3 py-3.5">{aksi(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="lg:hidden">
          {daftar.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 border-b border-line p-4 last:border-0">
              <div className="flex items-center gap-3">
                <Avatar nama={p.nama} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-label-m text-fg">{p.nama}</span>
                  <span className="truncate text-body-s text-fg-secondary">{p.email}</span>
                </div>
                <TagStatusAkun status={p.status} />
              </div>
              <p className="text-body-s text-fg-secondary">{p.instansi.nama}</p>
              {aksi(p)}
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={!!nonaktifkan}
        onClose={() => !proses && setNonaktifkan(null)}
        judul="Nonaktifkan akun petugas?"
        deskripsi={
          nonaktifkan &&
          `${nonaktifkan.nama} (${nonaktifkan.instansi.nama}) tidak bisa masuk sampai akun diaktifkan kembali. Draf tanggapan yang sudah ada tetap tersimpan.`
        }
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setNonaktifkan(null)} disabled={!!proses}>
              Batal
            </Button>
            <Button
              size="l"
              onClick={() => nonaktifkan && ubahStatus(nonaktifkan, "nonaktif")}
              loading={!!proses}
            >
              Nonaktifkan
            </Button>
          </div>
        }
      />
    </>
  );
}
