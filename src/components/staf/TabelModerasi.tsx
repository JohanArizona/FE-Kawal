"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessagesSquare } from "lucide-react";
import { Button, EmptyState, Modal, RadioCard, Textarea, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { ALASAN_LAPOR, teksAlasanLapor } from "@/components/petisi/diskusi/alasanLapor";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";

type Butir = components["schemas"]["ButirModerasiDto"];
type Tab = "reported" | "auto_hidden" | "hidden" | "restored";

const STATUS: Record<string, { label: string; kelas: string }> = {
  dilaporkan: { label: "Dilaporkan", kelas: "bg-brand-subtle text-brand" },
  disembunyikan_otomatis: { label: "Disembunyikan otomatis", kelas: "bg-warning-subtle text-warning-strong" },
  disembunyikan: { label: "Disembunyikan", kelas: "bg-muted text-fg" },
  tampil: { label: "Dipulihkan", kelas: "bg-success-subtle text-success" },
};

function TagStatus({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, kelas: "bg-subtle text-fg-secondary" };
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

/** Alasan dengan laporan terbanyak. */
function alasanTerbanyak(b: Butir) {
  const atas = [...b.rincian_alasan].sort((x, y) => y.jumlah - x.jumlah)[0];
  return atas ? teksAlasanLapor(atas.alasan) : null;
}

/**
 * SCR-A10 · tabel Moderasi Komentar dengan MOD-12 (Sembunyikan), Pulihkan, dan Abaikan.
 * Setelah aksi, baris keluar dari tab ini dan jumlah tiap tab dimuat ulang lewat router.refresh().
 */
export function TabelModerasi({
  tab,
  awal,
  kursorAwal,
}: {
  tab: Tab;
  awal: Butir[];
  kursorAwal: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [proses, setProses] = useState<string | null>(null);
  const [sembunyikan, setSembunyikan] = useState<Butir | null>(null);
  const [alasan, setAlasan] = useState("");
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<{ alasan?: string; catatan?: string }>({});

  const keluar = (id: string) => {
    setDaftar((d) => d.filter((x) => x.id !== id));
    router.refresh();
  };

  async function aksiSederhana(b: Butir, jenis: "restore" | "dismiss") {
    setProses(b.id);
    try {
      const opsi = { params: { path: { id: b.id } } };
      unwrap(
        jenis === "restore"
          ? await api.POST("/api/v1/admin/comments/{id}/restore", opsi)
          : await api.POST("/api/v1/admin/comments/{id}/dismiss", opsi),
      );
      toast(jenis === "restore" ? "Komentar dipulihkan" : "Laporan diabaikan, komentar tetap tampil");
      keluar(b.id);
    } catch (e) {
      if (e instanceof ApiError && (e.kode === "KOMENTAR_TIDAK_DITEMUKAN" || e.kode === "VALIDASI_GAGAL")) {
        toast(e.message, "error");
        keluar(b.id);
      } else galatUmum(e);
    } finally {
      setProses(null);
    }
  }

  async function kirimSembunyikan() {
    if (!sembunyikan) return;
    const g = {
      alasan: alasan ? undefined : "Pilih alasan penyembunyian.",
      catatan: catatan.length > 500 ? "Catatan maksimal 500 karakter." : undefined,
    };
    setGalat(g);
    if (g.alasan || g.catatan) return;
    setProses(sembunyikan.id);
    try {
      unwrap(
        await api.POST("/api/v1/admin/comments/{id}/hide", {
          params: { path: { id: sembunyikan.id } },
          body: { alasan, catatan: catatan.trim() || null },
        }),
      );
      toast("Komentar disembunyikan. Penulis menerima notifikasi.");
      if (tab !== "hidden") keluar(sembunyikan.id);
      setSembunyikan(null);
    } catch (e) {
      if (e instanceof ApiError && e.kode === "VALIDASI_GAGAL") setGalat(e.galatIsian());
      else galatUmum(e);
    } finally {
      setProses(null);
    }
  }

  async function muatLagi() {
    if (!kursor) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/admin/comments", { params: { query: { tab, after: kursor, limit: 20 } } }),
      );
      setDaftar((d) => [...d, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      galatUmum(e);
    } finally {
      setMemuat(false);
    }
  }

  function aksi(b: Butir) {
    const tersembunyi = b.status === "disembunyikan" || b.status === "disembunyikan_otomatis";
    return (
      <div className="flex flex-wrap items-center gap-2">
        {b.status !== "disembunyikan" && (
          <Button
            variant="outline"
            disabled={proses === b.id}
            onClick={() => {
              setAlasan(b.rincian_alasan[0]?.alasan ?? "");
              setCatatan("");
              setGalat({});
              setSembunyikan(b);
            }}
          >
            Sembunyikan
          </Button>
        )}
        {tersembunyi && (
          <Button variant="ghost" loading={proses === b.id} onClick={() => aksiSederhana(b, "restore")}>
            Pulihkan
          </Button>
        )}
        {b.status === "dilaporkan" && (
          <Button variant="ghost" loading={proses === b.id} onClick={() => aksiSederhana(b, "dismiss")}>
            Abaikan
          </Button>
        )}
      </div>
    );
  }

  if (daftar.length === 0) {
    return (
      <div className="rounded-lg bg-white">
        <EmptyState
          ikon={<MessagesSquare />}
          judul="Tidak ada komentar"
          keterangan="Belum ada komentar yang perlu ditinjau."
        />
      </div>
    );
  }

  const komentar = (b: Butir) => (
    <div className="flex flex-col gap-1">
      <span className="text-label-s text-fg">
        {b.penulis_nama} · {b.penulis_provinsi}
      </span>
      <span className="line-clamp-2 text-body-s text-fg-secondary">“{b.isi}”</span>
    </div>
  );
  const laporan = (b: Butir) => (
    <div className="flex flex-col gap-0.5">
      <span className="text-label-s text-fg">{b.jumlah_laporan} laporan</span>
      {alasanTerbanyak(b) && <span className="text-body-s text-fg-secondary">{alasanTerbanyak(b)}</span>}
    </div>
  );

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-white">
        <table className="w-full text-left max-lg:hidden">
          <thead className="border-b border-line text-label-s text-fg-secondary">
            <tr>
              {["Komentar", "Petisi", "Laporan", "Status", "Aksi"].map((h, i) => (
                <th key={h} scope="col" className={cn("py-3.5 font-medium", i === 0 ? "px-6" : "px-3")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daftar.map((b) => (
              <tr key={b.id} className="border-b border-line align-top last:border-0">
                <td className="max-w-[300px] px-6 py-4">{komentar(b)}</td>
                <td className="max-w-[220px] px-3 py-4">
                  <a
                    href={`/petisi/${b.petisi.nomor}#diskusi`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-body-s text-fg hover:underline"
                  >
                    {b.petisi.judul}
                  </a>
                </td>
                <td className="px-3 py-4">{laporan(b)}</td>
                <td className="px-3 py-4">
                  <TagStatus status={b.status} />
                </td>
                <td className="px-3 py-4">{aksi(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="lg:hidden">
          {daftar.map((b) => (
            <li key={b.id} className="flex flex-col gap-3 border-b border-line p-4 last:border-0">
              <TagStatus status={b.status} />
              {komentar(b)}
              <p className="text-body-s text-fg-secondary">{b.petisi.judul}</p>
              {laporan(b)}
              {aksi(b)}
            </li>
          ))}
        </ul>
      </div>

      {kursor && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={muatLagi} loading={memuat}>
            Muat lebih banyak
          </Button>
        </div>
      )}

      <Modal
        open={!!sembunyikan}
        onClose={() => !proses && setSembunyikan(null)}
        judul="Sembunyikan komentar"
        deskripsi="Pilih alasan. Penulis menerima notifikasi beserta alasannya, dan komentar diganti keterangan disembunyikan Admin."
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setSembunyikan(null)} disabled={!!proses}>
              Batal
            </Button>
            <Button size="l" onClick={kirimSembunyikan} loading={!!proses} disabled={!alasan}>
              Sembunyikan
            </Button>
          </div>
        }
      >
        {sembunyikan && (
          <div className="flex flex-col gap-1 rounded-md bg-subtle p-3.5">
            <p className="text-label-s text-fg">
              {sembunyikan.penulis_nama} · {sembunyikan.penulis_provinsi}
            </p>
            <p className="line-clamp-3 text-body-s text-fg-secondary">“{sembunyikan.isi}”</p>
          </div>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Alasan penyembunyian</legend>
          {ALASAN_LAPOR.map((a) => (
            <RadioCard
              key={a.value}
              name="alasan_sembunyi"
              value={a.value}
              judul={a.label}
              checked={alasan === a.value}
              onChange={() => setAlasan(a.value)}
              className="p-3"
            />
          ))}
          {galat.alasan && <p className="text-body-s text-brand">{galat.alasan}</p>}
        </fieldset>
        <Textarea
          label="Catatan untuk penulis (opsional)"
          value={catatan}
          maxLength={500}
          rows={3}
          onChange={(e) => setCatatan(e.target.value)}
          error={galat.catatan}
        />
      </Modal>
    </>
  );
}
