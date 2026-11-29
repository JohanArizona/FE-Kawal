"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { Button, buttonClass, StatusTag } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { SegmenPendukung } from "./SegmenPendukung";

type RingkasanDraf = components["schemas"]["RingkasanDrafDto"];

/**
 * SCR-W14 · Dukungan Awal (dibuka teman lewat tautan pribadi).
 * Ringkasan draf sengaja tanpa identitas pembuat (BR-16), jadi frame "Rani mengajak Anda" ditulis netral.
 */
export function DukungAwal({ token, draf }: { token: string; draf: RingkasanDraf }) {
  const galatUmum = useGalatUmum();
  const [jumlah, setJumlah] = useState(draf.jumlah_pendukung_awal);
  const [status, setStatus] = useState(draf.status);
  const [selesai, setSelesai] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [diblokir, setDiblokir] = useState(draf.status !== "draf");
  const [mengirim, setMengirim] = useState(false);
  // Satu kunci untuk aksi ini. Bila koneksi putus lalu diulang, hasilnya tidak berlipat.
  const kunci = useRef<string | null>(null);

  async function dukung() {
    setMengirim(true);
    setPesan(null);
    kunci.current ??= crypto.randomUUID();
    try {
      const hasil = unwrap(
        await api.POST("/api/v1/petitions/drafts/{token}/initial-supports", {
          params: { path: { token }, header: { "Idempotency-Key": kunci.current } },
        }),
      );
      setJumlah(hasil.jumlah_pendukung_awal);
      setStatus(hasil.status);
      setSelesai(true);
    } catch (e) {
      setMengirim(false);
      if (!(e instanceof ApiError)) return galatUmum(e);
      switch (e.kode) {
        case "PEMBUAT_TIDAK_BOLEH":
          setDiblokir(true);
          return setPesan(
            "Ini petisi Anda sendiri. Bagikan tautan ini ke teman dan keluarga untuk mendapat dukungan awal.",
          );
        case "PENDUKUNG_AWAL_PENUH":
          setDiblokir(true);
          return setPesan("Petisi ini sudah mencapai 21 pendukung awal. Terima kasih atas niat baik Anda.");
        case "SUDAH_MENDUKUNG":
          setDiblokir(true);
          return setPesan("Anda sudah menjadi pendukung awal petisi ini.");
        case "PETISI_TIDAK_MENERIMA_DUKUNGAN":
          setDiblokir(true);
          return setPesan("Petisi ini sudah tidak menerima dukungan awal.");
        case "KUNCI_IDEMPOTEN_BENTROK":
          kunci.current = null;
          return setPesan("Permintaan sebelumnya masih diproses. Coba lagi sebentar lagi.");
        case "BATAS_LAJU":
          return setPesan(e.message);
        default:
          return galatUmum(e);
      }
    }
  }

  return (
    <article className="flex flex-col gap-6 rounded-lg bg-white p-10 max-sm:rounded-none max-sm:bg-transparent max-sm:p-0">
      <p className="flex flex-wrap items-center gap-2 text-body-s text-fg-secondary">
        <StatusTag status={status} />
        Belum tayang · dukungan awal
      </p>

      <div className="flex flex-col gap-3">
        <p className="text-label-s text-brand max-sm:text-body-m">Anda diajak menjadi pendukung awal</p>
        <h1 className="text-h2 max-sm:text-m-h1">{draf.judul}</h1>
        <p className="text-body-s text-fg-secondary">Kepada {draf.instansi.nama}</p>
      </div>

      <p className="line-clamp-4 text-body-m whitespace-pre-line text-fg">{draf.isi}</p>

      <div className="flex flex-col gap-3 rounded-md bg-subtle p-4 max-sm:bg-white">
        <p className="text-label-s text-fg">
          {jumlah} dari {draf.minimal} pendukung awal
        </p>
        <SegmenPendukung jumlah={jumlah} minimal={draf.minimal} />
      </div>

      {selesai ? (
        <div className="flex flex-col gap-4">
          <p
            role="status"
            className="flex items-start gap-2.5 rounded-md bg-success-subtle p-4 text-body-s text-fg"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.75] text-success" aria-hidden />
            {status === "menunggu_pemeriksaan"
              ? "Terima kasih. Pendukung awal sudah lengkap, petisi ini sekarang menunggu pemeriksaan Admin."
              : `Terima kasih. Anda pendukung awal ke-${jumlah}. Petisi diperiksa Admin setelah ${draf.minimal} pendukung awal.`}
          </p>
          <Link href="/" className={buttonClass({ variant: "outline", size: "l", block: true })}>
            Ke Beranda
          </Link>
        </div>
      ) : (
        <>
          {pesan && <Peringatan>{pesan}</Peringatan>}
          <Button size="l" block onClick={dukung} loading={mengirim} disabled={diblokir}>
            Dukung sebagai pendukung awal
          </Button>
        </>
      )}

      <p className="flex items-start gap-2 text-body-s text-fg-secondary">
        <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
        Dukungan awal otomatis dihitung sebagai dukungan saat petisi tayang. Identitas Anda tidak ditampilkan
        ke publik.
      </p>
    </article>
  );
}
