"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button, Checkbox, Modal } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { formatTanggal } from "@/lib/format";
import { ModalAjakanMasuk } from "./ModalAjakanMasuk";

type DetailPetisi = components["schemas"]["DetailPetisiDto"];
type Profil = components["schemas"]["ProfilDto"];

/** Status yang tidak mungkin menerima dukungan. Selebihnya diputuskan server (409 PETISI_TIDAK_MENERIMA_DUKUNGAN). */
const TIDAK_MENERIMA = new Set([
  "draf",
  "menunggu_pemeriksaan",
  "ditolak",
  "ditutup",
  "tidak_dibahas",
  "selesai",
]);

/**
 * Id petisi untuk POST /petitions/{id}/supports.
 * Catatan kontrak: DetailPetisiDto di openapi.json belum memuat `id` (UUID), padahal endpoint aksi memakai {id}.
 * Selama backend belum menambahkannya, nomor publik dipakai sebagai cadangan. Sudah dilaporkan ke tim BE.
 */
function idPetisi(p: DetailPetisi) {
  return (p as DetailPetisi & { id?: string }).id ?? p.nomor;
}

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Tombol "Dukung petisi ini" (kontrak antar pemilik, dipakai Detail Petisi dan linimasa W00).
 * Guest -> MOD-01, warga -> MOD-02 -> POST supports -> /petisi/{nomor}/terima-kasih?jumlah=n.
 */
export function TombolDukung({
  petisi,
  profil,
  block = true,
}: {
  petisi: DetailPetisi;
  profil: Profil | null;
  block?: boolean;
}) {
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [modal, setModal] = useState<"masuk" | "konfirmasi" | null>(null);
  const [terimaKabar, setTerimaKabar] = useState(true);
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  /** Galat yang tidak akan berubah bila diulang (pembuat petisi, dukungan ditutup). */
  const [diblokir, setDiblokir] = useState(false);
  // Satu kunci per aksi dukung. Dibuat saat modal dibuka dan dipakai ulang bila permintaan diulang.
  const kunci = useRef<string | null>(null);

  if (petisi.dukungan_saya) {
    return (
      <Button size="l" block={block} variant="outline" disabled iconLeft={<CheckCircle2 aria-hidden />}>
        Anda mendukung sejak {formatTanggal(petisi.dukungan_saya.tanggal)}
      </Button>
    );
  }

  // Tanggal tutup tidak dicek di klien (jam peramban bisa salah). Server membalas PETISI_TIDAK_MENERIMA_DUKUNGAN.
  if (TIDAK_MENERIMA.has(petisi.status)) {
    return (
      <Button size="l" block={block} disabled>
        Dukungan sudah ditutup
      </Button>
    );
  }

  if (profil && profil.peran !== "warga") {
    return (
      <Button size="l" block={block} disabled title="Hanya warga yang dapat mendukung petisi">
        Dukung petisi ini
      </Button>
    );
  }

  function buka() {
    if (!profil) return setModal("masuk");
    kunci.current = crypto.randomUUID();
    setPesan(null);
    setDiblokir(false);
    setTerimaKabar(true);
    setModal("konfirmasi");
  }

  async function dukung() {
    if (mengirim) return;
    setMengirim(true);
    setPesan(null);
    const key = kunci.current ?? (kunci.current = crypto.randomUUID());
    try {
      let hasil;
      for (let coba = 0; ; coba++) {
        try {
          hasil = unwrap(
            await api.POST("/api/v1/petitions/{id}/supports", {
              params: { path: { id: idPetisi(petisi) }, header: { "Idempotency-Key": key } },
              body: { terima_kabar: terimaKabar },
            }),
          );
          break;
        } catch (e) {
          // Permintaan dengan kunci yang sama masih diproses server: tunggu lalu ulangi, hasilnya tidak berlipat.
          if (e instanceof ApiError && e.kode === "IDEMPOTENCY_SEDANG_DIPROSES" && coba < 3) {
            await tunggu(800);
            continue;
          }
          throw e;
        }
      }
      kunci.current = null;
      router.push(`/petisi/${petisi.nomor}/terima-kasih?jumlah=${hasil.jumlah_dukungan}`);
    } catch (e) {
      setMengirim(false);
      if (!(e instanceof ApiError)) return galatUmum(e); // kunci dipertahankan untuk dicoba lagi
      switch (e.kode) {
        case "SUDAH_MENDUKUNG":
          setModal(null);
          return router.refresh();
        case "PEMBUAT_TIDAK_BOLEH":
          setDiblokir(true);
          return setPesan("Anda tidak dapat mendukung petisi yang Anda buat sendiri.");
        case "PETISI_TIDAK_MENERIMA_DUKUNGAN":
          setDiblokir(true);
          setPesan(e.message);
          return router.refresh();
        case "BATAS_LAJU":
          return setPesan(e.message);
        default:
          return galatUmum(e);
      }
    }
  }

  return (
    <>
      <Button size="l" block={block} onClick={buka}>
        Dukung petisi ini
      </Button>

      <ModalAjakanMasuk
        open={modal === "masuk"}
        onClose={() => setModal(null)}
        lanjut={`/petisi/${petisi.nomor}`}
      />

      <Modal
        open={modal === "konfirmasi"}
        onClose={() => !mengirim && setModal(null)}
        judul="Dukung petisi ini?"
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setModal(null)} disabled={mengirim}>
              Batal
            </Button>
            <Button size="l" onClick={dukung} loading={mengirim} disabled={diblokir}>
              Dukung sekarang
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-1 rounded-md bg-subtle p-4">
          <p className="text-label-m text-fg">{petisi.judul}</p>
          <p className="text-body-s text-fg-secondary">Kepada {petisi.instansi.nama}</p>
        </div>
        {profil && (
          <p className="flex items-center gap-2 text-body-s text-fg-secondary">
            <ShieldCheck className="size-4 shrink-0 stroke-[1.75] text-success" aria-hidden />
            Anda mendukung sebagai <span className="text-label-s text-fg">{profil.nama}</span>
          </p>
        )}
        <Checkbox
          checked={terimaKabar}
          onChange={(e) => setTerimaKabar(e.target.checked)}
          label="Kirimi saya kabar terbaru petisi ini lewat email"
        />
        {pesan && <Peringatan>{pesan}</Peringatan>}
      </Modal>
    </>
  );
}
