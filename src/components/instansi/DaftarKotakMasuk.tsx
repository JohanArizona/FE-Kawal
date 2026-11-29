"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, Clock } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { api } from "@/lib/api/client";
import { pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal } from "@/lib/format";
import { Button, StatusTag, useToast } from "@/components/ui";

type Butir = components["schemas"]["ButirAntreanInstansiDto"];

/**
 * Daftar kartu Kotak Masuk Petugas dengan tombol "Muat lebih banyak" berkursor.
 * `status` kosong berarti tab gabungan (DPR) tanpa kursor lanjutan.
 */
export function DaftarKotakMasuk({
  awal,
  kursorAwal,
  status,
}: {
  awal: Butir[];
  kursorAwal: string | null;
  status: string | null;
}) {
  const toast = useToast();
  const [butir, setButir] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);

  async function muat() {
    if (!kursor || !status) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/agency/inbox", { params: { query: { status, after: kursor, limit: 20 } } }),
      );
      setButir((b) => [...b, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      toast(pesanGalatUmum(e), "error");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {butir.map((b) => (
          <li key={b.id}>
            <KartuKotakMasuk butir={b} />
          </li>
        ))}
      </ul>
      {kursor && status && (
        <Button variant="outline" size="l" className="self-center" loading={memuat} onClick={muat}>
          Muat lebih banyak
        </Button>
      )}
    </div>
  );
}

function KartuKotakMasuk({ butir: b }: { butir: Butir }) {
  const href = `/instansi/petisi/${b.id}`;
  const menunggu = b.status === "menunggu_tanggapan";
  const dpr = b.status === "dijadwalkan_dpr" || (b.dipertimbangkan_dpr && b.status === "ditanggapi");
  const sisa = b.sisa_hari ?? null;

  const tag = b.lewat_tenggat ? (
    <StatusTag status="lewat_tenggat" />
  ) : dpr ? (
    <StatusTag status="dipertimbangkan_dpr" />
  ) : (
    <StatusTag status={b.status} />
  );

  const keterangan = menunggu
    ? b.tenggat_tanggapan && `Tenggat ${formatTanggal(b.tenggat_tanggapan)}`
    : dpr && b.tanggal_ambang
      ? `Diteruskan ke DPR`
      : b.tenggat_tanggapan && `Tenggat ${formatTanggal(b.tenggat_tanggapan)}`;

  return (
    <article className="relative flex flex-col gap-4 rounded-lg bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="flex flex-wrap items-center gap-2.5">
          {tag}
          {keterangan && <span className="text-body-s text-fg-tertiary">{keterangan}</span>}
        </p>
        <h2 className="text-h3 max-sm:text-h4">
          <Link href={href} className="after:absolute after:inset-0 hover:underline">
            {b.judul}
          </Link>
        </h2>
        <p className="text-body-s text-fg-secondary">
          {formatAngka(b.jumlah_dukungan)} dukungan{b.ada_draf && menunggu ? " · draf tersimpan" : ""}
        </p>
      </div>
      <div className="relative z-10 flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        {menunggu && sisa !== null && (
          <span
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-label-s [&_svg]:size-3.5 [&_svg]:stroke-[1.75]",
              b.lewat_tenggat ? "bg-brand-subtle text-brand" : "bg-subtle text-fg",
            )}
          >
            <Clock aria-hidden />
            {sisa < 0 ? `Lewat ${Math.abs(sisa)} hari` : sisa === 0 ? "Hari ini" : `${sisa} hari lagi`}
          </span>
        )}
        {dpr && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-subtle px-2.5 text-label-s text-fg-secondary [&_svg]:size-3.5 [&_svg]:stroke-[1.75]">
            <CalendarClock aria-hidden />
            {b.status === "dijadwalkan_dpr" ? "Dijadwalkan DPR" : "Menunggu jadwal DPR"}
          </span>
        )}
        {menunggu ? (
          <Button href={`${href}/tanggapan`} variant={b.lewat_tenggat ? "primary" : "outline"}>
            {b.ada_draf ? "Lanjutkan draf" : "Tulis tanggapan"}
          </Button>
        ) : (
          <Button href={href} variant="outline">
            {dpr ? "Lihat detail" : "Lihat tanggapan"}
          </Button>
        )}
      </div>
    </article>
  );
}
