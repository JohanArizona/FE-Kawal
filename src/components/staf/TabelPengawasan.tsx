"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { Button, EmptyState, Modal, Select, StatusTag, Textarea, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatTanggal } from "@/lib/format";

type Butir = components["schemas"]["ButirAntreanInstansiDto"];
type Opsi = { value: string; label: string };

function SisaHari({ p }: { p: Butir }) {
  if (p.sisa_hari === null || p.sisa_hari === undefined || p.status !== "menunggu_tanggapan") return <>—</>;
  if (p.sisa_hari < 0) return <span className="text-brand">Lewat {Math.abs(p.sisa_hari)} hari</span>;
  return <>{p.sisa_hari} hari</>;
}

/**
 * SCR-A06 · tabel Pengawasan Tanggapan beserta MOD-05 (Alihkan) dan MOD-06 (Minta tanggapan ulang).
 * Catatan kontrak: butir belum memuat tanda "sudah dialihkan", jadi tanda itu baru diketahui dari 409 SUDAH_DIALIHKAN.
 */
export function TabelPengawasan({
  awal,
  kursorAwal,
  query,
  instansi,
}: {
  awal: Butir[];
  kursorAwal: string | null;
  query: { agency?: string; status?: "menunggu_tanggapan" | "ditanggapi" | "lewat_tenggat" };
  instansi: Opsi[];
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [dialihkan, setDialihkan] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<{ jenis: "alihkan" | "ulang"; p: Butir } | null>(null);
  const [tujuan, setTujuan] = useState("");
  const [alasan, setAlasan] = useState("");
  const [galat, setGalat] = useState<{ instansi?: string; alasan?: string }>({});
  const [mengirim, setMengirim] = useState(false);

  const perbarui = (id: string, ubah: Partial<Butir>) =>
    setDaftar((d) => d.map((x) => (x.id === id ? { ...x, ...ubah } : x)));

  function buka(jenis: "alihkan" | "ulang", p: Butir) {
    setTujuan("");
    setAlasan("");
    setGalat({});
    setModal({ jenis, p });
  }

  async function muatLagi() {
    if (!kursor) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/admin/monitoring", {
          params: { query: { ...query, after: kursor, limit: 20 } },
        }),
      );
      setDaftar((d) => [...d, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      galatUmum(e);
    } finally {
      setMemuat(false);
    }
  }

  async function kirim() {
    if (!modal) return;
    const a = alasan.trim();
    const g = {
      instansi: modal.jenis === "alihkan" && !tujuan ? "Pilih instansi tujuan baru." : undefined,
      alasan: a.length < 10 ? "Alasan minimal 10 karakter." : undefined,
    };
    setGalat(g);
    if (g.instansi || g.alasan) return;
    setMengirim(true);
    const { p } = modal;
    try {
      if (modal.jenis === "alihkan") {
        const hasil = unwrap(
          await api.POST("/api/v1/admin/petitions/{id}/reassign", {
            params: { path: { id: p.id } },
            body: { instansi: tujuan, alasan: a },
          }),
        );
        const baru = instansi.find((i) => i.value === hasil.instansi_baru);
        perbarui(p.id, {
          instansi: { kode: hasil.instansi_baru, nama: baru?.label ?? hasil.instansi_baru },
          tenggat_tanggapan: hasil.tenggat_baru,
          sisa_hari: 30,
          lewat_tenggat: false,
        });
        setDialihkan((s) => new Set(s).add(p.id));
        toast("Petisi dialihkan. Instansi baru mendapat tenggat 30 hari.");
      } else {
        const hasil = unwrap(
          await api.POST("/api/v1/admin/petitions/{id}/request-revision", {
            params: { path: { id: p.id } },
            body: { alasan: a },
          }),
        );
        perbarui(p.id, {
          status: "menunggu_tanggapan",
          tenggat_tanggapan: hasil.tenggat_baru,
          sisa_hari: 14,
          lewat_tenggat: false,
        });
        toast("Permintaan tanggapan ulang terkirim. Tenggat baru 14 hari.");
      }
      setModal(null);
    } catch (e) {
      if (e instanceof ApiError && e.kode === "SUDAH_DIALIHKAN") {
        setDialihkan((s) => new Set(s).add(p.id));
        setModal(null);
        toast("Petisi ini sudah pernah dialihkan. Pengalihan hanya bisa dilakukan sekali.", "error");
      } else if (e instanceof ApiError && e.kode === "TRANSISI_TIDAK_SAH") {
        setModal(null);
        toast(e.message, "error");
        router.refresh();
      } else if (e instanceof ApiError && e.kode === "VALIDASI_GAGAL") {
        setGalat(e.galatIsian());
      } else galatUmum(e);
    } finally {
      setMengirim(false);
    }
  }

  function aksi(p: Butir) {
    if (p.status === "menunggu_tanggapan") {
      return dialihkan.has(p.id) ? (
        <span className="text-body-s text-fg-tertiary">Sudah dialihkan sekali</span>
      ) : (
        <Button variant="outline" onClick={() => buka("alihkan", p)}>
          Alihkan
        </Button>
      );
    }
    if (p.status === "ditanggapi")
      return (
        <Button variant="outline" onClick={() => buka("ulang", p)}>
          Minta ulang
        </Button>
      );
    return <span className="text-body-s text-fg-tertiary">—</span>;
  }

  if (daftar.length === 0) {
    return (
      <div className="rounded-lg bg-white">
        <EmptyState
          judul="Tidak ada petisi"
          keterangan="Tidak ada petisi yang cocok dengan pilihan saring."
        />
      </div>
    );
  }

  const status = (p: Butir) => (
    <StatusTag status={p.lewat_tenggat ? "lewat_tenggat" : p.status} className="whitespace-nowrap" />
  );

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-white">
        <table className="w-full text-left max-lg:hidden">
          <thead className="border-b border-line text-label-s text-fg-secondary">
            <tr>
              {["Petisi", "Instansi", "Tenggat", "Sisa hari", "Status", "Aksi"].map((h, i) => (
                <th key={h} scope="col" className={cn("py-3.5 font-medium", i === 0 ? "px-6" : "px-3")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daftar.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="max-w-[260px] px-6 py-4 text-label-m text-fg">{p.judul}</td>
                <td className="px-3 py-4 text-body-s text-fg-secondary">{p.instansi.nama}</td>
                <td className="px-3 py-4 text-body-s whitespace-nowrap text-fg-secondary">
                  {p.tenggat_tanggapan ? formatTanggal(p.tenggat_tanggapan) : "—"}
                </td>
                <td className="px-3 py-4 text-body-s whitespace-nowrap text-fg-secondary">
                  <SisaHari p={p} />
                </td>
                <td className="px-3 py-4">{status(p)}</td>
                <td className="px-3 py-4">{aksi(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="lg:hidden">
          {daftar.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 border-b border-line p-4 last:border-0">
              <div className="flex flex-wrap items-center gap-2">{status(p)}</div>
              <p className="text-label-m text-fg">{p.judul}</p>
              <p className="text-body-s text-fg-secondary">
                {p.instansi.nama}
                {p.tenggat_tanggapan && ` · tenggat ${formatTanggal(p.tenggat_tanggapan)}`} ·{" "}
                <SisaHari p={p} />
              </p>
              <div>{aksi(p)}</div>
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
        open={!!modal}
        onClose={() => !mengirim && setModal(null)}
        judul={modal?.jenis === "alihkan" ? "Alihkan petisi" : "Minta tanggapan ulang"}
        deskripsi={
          modal &&
          (modal.jenis === "alihkan"
            ? `“${modal.p.judul}” saat ini ditujukan ke ${modal.p.instansi.nama}.`
            : `“${modal.p.judul}” · ${modal.p.instansi.nama}`)
        }
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setModal(null)} disabled={mengirim}>
              Batal
            </Button>
            <Button size="l" onClick={kirim} loading={mengirim}>
              {modal?.jenis === "alihkan" ? "Alihkan" : "Kirim permintaan"}
            </Button>
          </div>
        }
      >
        {modal?.jenis === "alihkan" && (
          <Select
            label="Instansi baru"
            placeholder="Pilih instansi"
            options={instansi.filter((i) => i.value !== modal.p.instansi.kode)}
            value={tujuan}
            onChange={(e) => setTujuan(e.target.value)}
            error={galat.instansi}
          />
        )}
        <Textarea
          label={modal?.jenis === "alihkan" ? "Alasan pengalihan" : "Alasan"}
          value={alasan}
          maxLength={1000}
          rows={4}
          onChange={(e) => setAlasan(e.target.value)}
          bantuan={
            modal?.jenis === "alihkan"
              ? "Wajib diisi. Ditampilkan di linimasa petisi."
              : "Wajib diisi. Dikirim ke petugas instansi."
          }
          error={galat.alasan}
        />
        {modal?.jenis === "alihkan" ? (
          <p className="flex items-start gap-2.5 rounded-md bg-warning-subtle p-3.5 text-body-s text-warning-strong">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
            Pengalihan hanya bisa dilakukan sekali. Instansi baru mendapat tenggat 30 hari sejak dialihkan.
          </p>
        ) : (
          <p className="flex items-start gap-2.5 rounded-md bg-subtle p-3.5 text-body-s text-fg-secondary">
            <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
            Instansi mendapat tenggat baru 14 hari. Tanggapan lama tetap tampil dengan label digantikan.
          </p>
        )}
      </Modal>
    </>
  );
}
