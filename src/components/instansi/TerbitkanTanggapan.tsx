"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Eye } from "lucide-react";
import { api, kunciIdempotensi } from "@/lib/api/client";
import { ApiError, pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { Button, Modal, StatusTag, useToast } from "@/components/ui";

/**
 * Bilah pratinjau SCR-P07 (navy) dengan Kembali ubah dan Terbitkan, lalu MOD-07 Modal Konfirmasi Terbit.
 * Idempotency-Key dibuat sekali per pembukaan modal dan dipakai ulang bila tombol ditekan lagi.
 */
export function TerbitkanTanggapan({
  id,
  sikap,
  jumlahLampiran,
  panjangPenjelasan,
  siap,
}: {
  id: string;
  sikap: string | null;
  jumlahLampiran: number;
  panjangPenjelasan: number;
  /** false bila sikap belum dipilih atau penjelasan kurang dari 300 karakter. */
  siap: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [buka, setBuka] = useState(false);
  const [kunci, setKunci] = useState<Record<string, string> | null>(null);
  const [memuat, setMemuat] = useState(false);

  function bukaModal() {
    setKunci(kunciIdempotensi());
    setBuka(true);
  }

  async function terbitkan() {
    if (!kunci) return;
    setMemuat(true);
    try {
      unwrap(
        await api.POST("/api/v1/agency/petitions/{id}/response/publish", {
          params: { path: { id }, header: kunci } as never,
        }),
      );
      toast("Tanggapan resmi terbit.");
      router.replace(`/instansi/petisi/${id}`);
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError && e.kode === "IDEMPOTENCY_SEDANG_DIPROSES") {
        toast("Tanggapan sedang diproses. Tunggu sebentar lalu muat ulang.", "info");
      } else if (e instanceof ApiError && e.kode === "TANGGAPAN_SUDAH_TERBIT") {
        toast("Tanggapan untuk petisi ini sudah terbit.", "info");
        router.replace(`/instansi/petisi/${id}`);
        router.refresh();
      } else if (e instanceof ApiError && e.kode === "VALIDASI_GAGAL") {
        const g = e.galatIsian();
        toast(g.penjelasan ?? g.sikap ?? e.message, "error");
        setBuka(false);
      } else {
        toast(pesanGalatUmum(e), "error");
      }
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 rounded-lg bg-inverse p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3 [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
          <Eye aria-hidden />
          <div>
            <p className="text-label-m">Pratinjau tanggapan</p>
            <p className="text-body-s text-fg-inverse-muted">
              Tampilan ini sama dengan yang dilihat publik. Setelah terbit, tanggapan tidak dapat diubah.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button href={`/instansi/petisi/${id}/tanggapan`} variant="light">
            Kembali ubah
          </Button>
          <Button onClick={bukaModal} disabled={!siap}>
            Terbitkan
          </Button>
        </div>
      </div>

      <Modal
        open={buka}
        onClose={() => !memuat && setBuka(false)}
        judul="Terbitkan tanggapan?"
        ikon={<AlertTriangle className="text-brand" />}
        deskripsi="Tanggapan yang sudah terbit tidak dapat diubah atau dihapus. Perbaikan hanya lewat permintaan tanggapan ulang dari Admin."
      >
        <dl className="flex flex-col gap-2.5 rounded-md bg-subtle p-4 text-body-s">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-fg-secondary">Sikap</dt>
            <dd>{sikap ? <StatusTag status={sikap} /> : "-"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg-secondary">Lampiran</dt>
            <dd className="text-label-s text-fg">
              {jumlahLampiran ? `${jumlahLampiran} file PDF` : "Tanpa lampiran"}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg-secondary">Penjelasan</dt>
            <dd className="text-label-s text-fg">{panjangPenjelasan.toLocaleString("id-ID")} karakter</dd>
          </div>
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end sm:gap-2">
          <Button
            size="l"
            variant="outline"
            onClick={() => setBuka(false)}
            disabled={memuat}
            className="order-2 sm:order-1 sm:border-transparent sm:bg-transparent"
          >
            Batal
          </Button>
          <Button size="l" onClick={terbitkan} loading={memuat} className="order-1 sm:order-2">
            Terbitkan
          </Button>
        </div>
      </Modal>
    </>
  );
}
