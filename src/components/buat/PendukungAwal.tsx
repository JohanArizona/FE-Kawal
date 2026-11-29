"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, Lock, Users } from "lucide-react";
import { Avatar, Button, Input, Modal, StatusTag, Textarea, useToast } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { formatAngka, formatTanggal } from "@/lib/format";
import { SegmenPendukung } from "./SegmenPendukung";

type PetisiSaya = components["schemas"]["PetisiSayaDto"];

const MINIMAL = 5;
const PESAN_TERKUNCI = "Draf sudah punya pendukung awal, sehingga tidak dapat diubah atau dibatalkan.";

/**
 * SCR-W09 · Pendukung Awal. Pembuat membagikan tautan pribadi sampai 5 warga mendukung.
 * Draf bisa diubah atau dibatalkan hanya sebelum ada pendukung awal (409 DRAF_TERKUNCI).
 *
 * Catatan kontrak: API belum menyediakan nama pendukung awal, jadi daftar menampilkan pembuat dan jumlah saja.
 */
export function PendukungAwal({
  petisi,
  namaPembuat,
  sisaHari,
}: {
  petisi: PetisiSaya;
  namaPembuat: string;
  sisaHari: number | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [modal, setModal] = useState<"ubah" | "batal" | null>(null);
  const [judul, setJudul] = useState(petisi.judul);
  const [isi, setIsi] = useState("");
  const [galat, setGalat] = useState<{ judul?: string; isi?: string }>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  const n = petisi.jumlah_pendukung_awal;
  const menunggu = petisi.status === "menunggu_pemeriksaan";
  const bisaDiubah = petisi.status === "draf" && n === 0;
  const tautan = petisi.tautan_draf ?? "";
  const namaDepan = namaPembuat.split(" ")[0];
  const ajakan = `Bantu saya mengumpulkan pendukung awal untuk petisi "${petisi.judul}" di Kawal:`;

  async function salin() {
    try {
      await navigator.clipboard.writeText(tautan);
      toast("Tautan pribadi disalin");
    } catch {
      toast("Tautan tidak dapat disalin. Salin manual dari kotak tautan.", "error");
    }
  }

  async function bagikanLainnya() {
    if (navigator.share) {
      try {
        await navigator.share({ title: petisi.judul, text: ajakan, url: tautan });
      } catch {
        // pengguna menutup lembar bagikan
      }
      return;
    }
    salin();
  }

  function tutup() {
    if (memproses) return;
    setModal(null);
    setPesan(null);
    setGalat({});
  }

  function tanganiGalat(err: unknown) {
    setMemproses(false);
    if (!(err instanceof ApiError)) return galatUmum(err);
    if (err.kode === "DRAF_TERKUNCI") {
      setPesan(PESAN_TERKUNCI);
      return router.refresh();
    }
    if (err.kode === "VALIDASI_GAGAL") return setGalat(err.galatIsian());
    galatUmum(err);
  }

  async function simpanUbahan() {
    const j = judul.replace(/\s+/g, " ").trim();
    const g = {
      judul: j.length < 10 || j.length > 80 ? "Judul harus 10 sampai 80 karakter." : undefined,
      isi:
        isi && (isi.trim().length < 100 || isi.trim().length > 3000)
          ? "Isi harus 100 sampai 3.000 karakter."
          : undefined,
    };
    setGalat(g);
    if (g.judul || g.isi) return;
    setMemproses(true);
    try {
      unwrap(
        await api.PATCH("/api/v1/me/petitions/{id}", {
          params: { path: { id: petisi.id } },
          body: { judul: j, ...(isi.trim() ? { isi: isi.trim() } : {}) },
        }),
      );
      setMemproses(false);
      setModal(null);
      toast("Draf petisi diperbarui");
      router.refresh();
    } catch (err) {
      tanganiGalat(err);
    }
  }

  async function batalkan() {
    setMemproses(true);
    try {
      unwrap(await api.DELETE("/api/v1/me/petitions/{id}", { params: { path: { id: petisi.id } } }));
      toast("Draf petisi dibatalkan");
      router.replace("/saya/petisi");
      router.refresh();
    } catch (err) {
      tanganiGalat(err);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <StatusTag status={petisi.status} className="self-start" />
        <h1 className="text-h1 max-sm:text-m-h1">
          {menunggu ? "Petisi Anda sedang diperiksa" : "Kumpulkan 5 pendukung awal"}
        </h1>
        <p className="text-body-m text-fg-secondary">
          {menunggu ? (
            "Pendukung awal sudah terkumpul. Admin memeriksa petisi Anda terhadap aturan pemuatan sebelum tayang untuk publik. Hasilnya dikirim lewat notifikasi dan email."
          ) : (
            <>
              <span className="sm:hidden">
                Bagikan tautan pribadi. Setelah 5 orang mendukung, Admin memeriksa petisi Anda.
              </span>
              <span className="max-sm:hidden">
                Bagikan tautan pribadi ke teman dan keluarga. Setelah 5 orang mendukung, Admin memeriksa
                petisi Anda sebelum tayang untuk publik.
              </span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-lg bg-white p-5">
        <div className="flex items-end justify-between gap-3">
          <p className="flex items-baseline gap-2">
            <span className="text-number-xl text-fg">{formatAngka(n)}</span>
            <span className="text-body-s text-fg-secondary">
              dari {MINIMAL}
              <span className="max-sm:hidden"> pendukung awal</span>
            </span>
          </p>
          {!menunggu && sisaHari !== null && (
            <p className="pb-1 text-label-s text-fg-secondary">Sisa {sisaHari} hari</p>
          )}
        </div>
        <SegmenPendukung jumlah={n} minimal={MINIMAL} />
        <p className="text-label-s text-fg max-sm:hidden">{petisi.judul}</p>
      </div>

      {!menunggu && tautan && (
        <>
          <div className="flex flex-col gap-2">
            <p id="label-tautan" className="text-label-s text-fg max-sm:sr-only">
              Tautan pribadi
            </p>
            <div className="flex gap-2">
              <div
                aria-labelledby="label-tautan"
                className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-md bg-white px-3.5 text-body-m text-fg"
              >
                <Lock className="size-3.5 shrink-0 stroke-[1.75] text-fg-tertiary" aria-hidden />
                <span className="truncate">{tautan.replace(/^https?:\/\//, "")}</span>
                {/* Seluler (frame W09): ikon salin di dalam kotak tautan. */}
                <button
                  type="button"
                  onClick={salin}
                  aria-label="Salin tautan pribadi"
                  className="-mr-1.5 ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-md text-fg hover:bg-subtle sm:hidden"
                >
                  <Copy className="size-4 stroke-[1.75]" aria-hidden />
                </button>
              </div>
              <Button variant="dark" size="l" className="h-12 max-sm:hidden" onClick={salin}>
                Salin
              </Button>
            </div>
          </div>
          <div className="flex gap-3 max-sm:flex-col">
            <Button
              size="l"
              className="sm:flex-1"
              onClick={() =>
                window.open(
                  `https://wa.me/?text=${encodeURIComponent(`${ajakan} ${tautan}`)}`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
            >
              Bagikan ke WhatsApp
            </Button>
            <Button size="l" variant="outline" className="max-sm:hidden sm:flex-1" onClick={bagikanLainnya}>
              Bagikan lainnya
            </Button>
            <Button size="l" variant="outline" className="sm:hidden" onClick={salin}>
              Salin tautan
            </Button>
          </div>
        </>
      )}

      <section className="flex flex-col gap-1">
        <h2 className="pb-2 text-h4">Pendukung awal</h2>
        <div className="flex items-center gap-3 border-b border-line py-3">
          <Avatar nama={namaPembuat} />
          <div className="flex flex-col">
            <span className="text-label-s text-fg">{namaDepan} (Anda)</span>
            <span className="text-body-s text-fg-secondary">
              Pembuat · {formatTanggal(petisi.dibuat_pada)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 border-b border-line py-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-subtle text-fg-secondary">
            <Users className="size-4 stroke-[1.75]" aria-hidden />
          </span>
          <div className="flex flex-col">
            <span className="text-label-s text-fg">
              {n === 0 ? "Belum ada pendukung awal" : `${formatAngka(n)} warga sudah mendukung`}
            </span>
            <span className="text-body-s text-fg-secondary">
              {n >= MINIMAL ? "Batas minimal tercapai" : `${MINIMAL - n} lagi agar petisi diperiksa Admin`}
            </span>
          </div>
        </div>
        <p className="pt-2 text-body-s text-fg-tertiary">Identitas pendukung awal tidak ditampilkan.</p>
      </section>

      {bisaDiubah && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-5">
          <Button variant="outline" onClick={() => setModal("ubah")}>
            Ubah draf
          </Button>
          <Button variant="ghost" onClick={() => setModal("batal")} className="text-brand">
            Batalkan draf
          </Button>
        </div>
      )}

      <Modal
        open={modal === "ubah"}
        onClose={tutup}
        judul="Ubah draf petisi"
        deskripsi="Draf hanya bisa diubah sebelum ada pendukung awal."
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={tutup} disabled={memproses}>
              Batal
            </Button>
            <Button size="l" onClick={simpanUbahan} loading={memproses}>
              Simpan perubahan
            </Button>
          </div>
        }
      >
        <Input
          label="Judul petisi"
          value={judul}
          maxLength={80}
          onChange={(e) => setJudul(e.target.value)}
          bantuan={`${judul.length} / 80 karakter`}
          error={galat.judul}
        />
        <Textarea
          label="Isi petisi baru (opsional)"
          value={isi}
          maxLength={3000}
          onChange={(e) => setIsi(e.target.value)}
          bantuan="Kosongkan bila isi tidak diubah. Minimal 100 karakter."
          error={galat.isi}
        />
        {pesan && <Peringatan>{pesan}</Peringatan>}
      </Modal>

      <Modal
        open={modal === "batal"}
        onClose={tutup}
        judul="Batalkan draf petisi?"
        deskripsi="Draf dan gambarnya dihapus permanen. Tautan pribadi tidak bisa dipakai lagi."
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={tutup} disabled={memproses}>
              Kembali
            </Button>
            <Button size="l" onClick={batalkan} loading={memproses}>
              Batalkan draf
            </Button>
          </div>
        }
      >
        {pesan && <Peringatan>{pesan}</Peringatan>}
      </Modal>
    </div>
  );
}
