"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Checkbox, Modal, RadioCard, Textarea, useToast } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { denganUlang } from "@/components/akun/idempoten";
import { ALASAN_TOLAK, type AlasanTolak } from "@/components/buat/alasan";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

type PetisiMirip = components["schemas"]["PetisiMiripDto"];

/** Teks pilihan MOD-04 (sedikit lebih panjang dari panduan pengaju). */
const LABEL_ALASAN: Record<AlasanTolak, string> = {
  ...ALASAN_TOLAK,
  pengadilan: "Menyangkut perkara yang sedang berjalan di pengadilan",
  nama_pegawai: "Menyebut nama pegawai instansi selain pejabat pimpinan",
};

/**
 * Tombol Setujui dan Tolak di SCR-A05, beserta MOD-04 · Modal Alasan Penolakan.
 * Satu Idempotency-Key per aksi, dibuat saat modal dibuka dan dipakai ulang bila permintaan diulang.
 * Catatan kontrak: API meminta petisi_serupa_id (UUID), jadi rujukan dipilih dari daftar petisi mirip.
 */
export function AksiPemeriksaan({
  id,
  judul,
  petisiMirip,
}: {
  id: string;
  judul: string;
  petisiMirip: PetisiMirip[];
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [modal, setModal] = useState<"setujui" | "tolak" | null>(null);
  const [alasan, setAlasan] = useState<AlasanTolak[]>([]);
  const [serupa, setSerupa] = useState("");
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<{ petisi_serupa_id?: string; catatan?: string; alasan?: string }>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [sudahDiputus, setSudahDiputus] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const kunci = useRef<string | null>(null);

  function buka(m: "setujui" | "tolak") {
    kunci.current = crypto.randomUUID();
    setPesan(null);
    setGalat({});
    setModal(m);
  }

  function tutup() {
    if (!mengirim) setModal(null);
  }

  function tanganiGalat(e: unknown) {
    setMengirim(false);
    if (!(e instanceof ApiError)) return galatUmum(e); // kunci dipertahankan untuk dicoba lagi
    if (e.kode === "TRANSISI_TIDAK_SAH" || e.kode === "TIDAK_DITEMUKAN") {
      setSudahDiputus(true);
      setPesan("Petisi ini sudah diputuskan Admin lain. Muat ulang antrean untuk melihat status terbaru.");
      return;
    }
    if (e.kode === "VALIDASI_GAGAL") return setGalat(e.galatIsian());
    galatUmum(e);
  }

  async function setujui() {
    setMengirim(true);
    try {
      const hasil = await denganUlang(async () =>
        unwrap(
          await api.POST("/api/v1/admin/reviews/{id}/approve", {
            params: { path: { id }, header: { "Idempotency-Key": kunci.current! } },
          }),
        ),
      );
      toast(`Petisi ${hasil.nomor} disetujui dan tayang`);
      router.push("/admin/pemeriksaan");
      router.refresh();
    } catch (e) {
      tanganiGalat(e);
    }
  }

  async function tolak() {
    const g = {
      alasan: alasan.length ? undefined : "Pilih minimal satu alasan.",
      petisi_serupa_id:
        alasan.includes("serupa") && !serupa ? "Pilih petisi serupa yang menjadi rujukan." : undefined,
      catatan: catatan.length > 500 ? "Catatan maksimal 500 karakter." : undefined,
    };
    setGalat(g);
    if (g.alasan || g.petisi_serupa_id || g.catatan) return;
    setMengirim(true);
    try {
      const hasil = await denganUlang(async () =>
        unwrap(
          await api.POST("/api/v1/admin/reviews/{id}/reject", {
            params: { path: { id }, header: { "Idempotency-Key": kunci.current! } },
            body: {
              alasan,
              catatan: catatan.trim() || null,
              petisi_serupa_id: alasan.includes("serupa") ? serupa : null,
            },
          }),
        ),
      );
      toast(`Petisi ${hasil.nomor} ditolak`);
      router.push("/admin/pemeriksaan");
      router.refresh();
    } catch (e) {
      tanganiGalat(e);
    }
  }

  const ubahAlasan = (a: AlasanTolak, nyala: boolean) => {
    kunci.current = crypto.randomUUID(); // isi berubah, kunci lama tidak boleh dipakai untuk isi berbeda
    setAlasan((d) => (nyala ? [...d, a] : d.filter((x) => x !== a)));
  };

  const publik = petisiMirip.filter((p) => p.status !== "menunggu_pemeriksaan" && p.status !== "draf");

  return (
    <>
      {sudahDiputus && !modal && (
        <Peringatan>
          Petisi ini sudah diputuskan Admin lain.{" "}
          <Link href="/admin/pemeriksaan" className="font-semibold underline underline-offset-2">
            Kembali ke antrean
          </Link>
        </Peringatan>
      )}
      <div className="flex gap-3">
        <Button
          size="l"
          variant="outline"
          className="flex-1"
          onClick={() => buka("tolak")}
          disabled={sudahDiputus}
        >
          Tolak
        </Button>
        <Button size="l" className="flex-1" onClick={() => buka("setujui")} disabled={sudahDiputus}>
          Setujui
        </Button>
      </div>

      <Modal
        open={modal === "setujui"}
        onClose={tutup}
        judul="Setujui petisi ini?"
        deskripsi={`"${judul}" langsung tayang untuk publik selama 6 bulan dan mulai menerima dukungan.`}
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={tutup} disabled={mengirim}>
              Batal
            </Button>
            <Button size="l" onClick={setujui} loading={mengirim} disabled={sudahDiputus}>
              Setujui dan tayangkan
            </Button>
          </div>
        }
      >
        {pesan && <Peringatan>{pesan}</Peringatan>}
      </Modal>

      <Modal
        open={modal === "tolak"}
        onClose={tutup}
        judul="Tolak petisi"
        deskripsi="Pilih minimal satu alasan baku. Alasan ditampilkan terbuka di halaman Petisi Ditolak."
        className="sm:max-w-[560px]"
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="ghost" size="l" onClick={tutup} disabled={mengirim}>
              Batal
            </Button>
            <Button size="l" onClick={tolak} loading={mengirim} disabled={!alasan.length || sudahDiputus}>
              Tolak petisi
            </Button>
          </div>
        }
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Alasan penolakan</legend>
          {(Object.keys(LABEL_ALASAN) as AlasanTolak[]).map((a) => (
            <Checkbox
              key={a}
              label={LABEL_ALASAN[a]}
              checked={alasan.includes(a)}
              onChange={(e) => ubahAlasan(a, e.target.checked)}
            />
          ))}
        </fieldset>

        {alasan.includes("serupa") && (
          <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-label-s text-fg">Petisi serupa</legend>
            {publik.length === 0 ? (
              <p className="text-body-s text-fg-secondary">
                Tidak ada petisi publik yang mirip. Hapus centang alasan ini atau pilih alasan lain.
              </p>
            ) : (
              publik.map((p) => (
                <RadioCard
                  key={p.id}
                  name="petisi_serupa"
                  value={p.id}
                  checked={serupa === p.id}
                  onChange={() => {
                    kunci.current = crypto.randomUUID();
                    setSerupa(p.id);
                  }}
                  judul={p.judul}
                  keterangan={p.nomor}
                />
              ))
            )}
            {galat.petisi_serupa_id && <p className="text-body-s text-brand">{galat.petisi_serupa_id}</p>}
          </fieldset>
        )}

        <Textarea
          label="Catatan untuk pembuat (opsional)"
          value={catatan}
          maxLength={500}
          rows={3}
          onChange={(e) => {
            kunci.current = crypto.randomUUID();
            setCatatan(e.target.value);
          }}
          error={galat.catatan}
        />
        {pesan && <Peringatan>{pesan}</Peringatan>}
      </Modal>
    </>
  );
}
