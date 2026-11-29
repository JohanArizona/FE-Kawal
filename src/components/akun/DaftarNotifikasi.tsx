"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Bell,
  Building2,
  CircleCheck,
  Clock,
  EyeOff,
  Landmark,
  MessageCircle,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { Button, EmptyState, useToast } from "@/components/ui";
import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatTanggal } from "@/lib/format";
import { useGalatUmum } from "./galat";

type Notifikasi = components["schemas"]["NotifikasiDto"];

const IKON: Record<string, ReactNode> = {
  balasan_komentar: <MessageCircle aria-hidden />,
  hasil_pemeriksaan: <ShieldCheck aria-hidden />,
  pendukung_awal_lengkap: <Users aria-hidden />,
  draf_dihapus: <Trash2 aria-hidden />,
  ambang_10000: <CircleCheck aria-hidden />,
  label_dpr: <Landmark aria-hidden />,
  tahap_dpr: <Landmark aria-hidden />,
  tanggapan_terbit: <Building2 aria-hidden />,
  petisi_ditutup: <Clock aria-hidden />,
  komentar_disembunyikan: <EyeOff aria-hidden />,
};

/** "30 menit lalu", "2 jam lalu", "Kemarin", "3 hari lalu", lalu tanggal. Waktu acuan dari server. */
function waktuRelatif(iso: string, sekarang: number) {
  const menit = Math.max(0, Math.round((sekarang - new Date(iso).getTime()) / 60_000));
  if (menit < 1) return "Baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari === 1) return "Kemarin";
  if (hari < 7) return `${hari} hari lalu`;
  return formatTanggal(iso);
}

/** SCR-W12 · daftar notifikasi. Klik menandai dibaca lalu membuka tautan terkait. */
export function DaftarNotifikasi({
  awal,
  kursorAwal,
  belumDibaca,
  sekarang,
}: {
  awal: Notifikasi[];
  kursorAwal: string | null;
  belumDibaca: number;
  /** Waktu render server (ms), supaya teks relatif sama di server dan peramban. */
  sekarang: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [daftar, setDaftar] = useState(awal);
  const [kursor, setKursor] = useState(kursorAwal);
  const [memuat, setMemuat] = useState(false);
  const [menandai, setMenandai] = useState(false);

  async function buka(n: Notifikasi) {
    if (!n.dibaca) {
      setDaftar((d) => d.map((x) => (x.id === n.id ? { ...x, dibaca: true } : x)));
      // Tidak menunggu: gagal menandai tidak boleh menghalangi pengguna membuka tautan.
      api.POST("/api/v1/me/notifications/read", { body: { id: n.id } }).catch(() => {});
    }
    if (n.tautan) router.push(n.tautan);
    else router.refresh();
  }

  async function tandaiSemua() {
    setMenandai(true);
    try {
      unwrap(await api.POST("/api/v1/me/notifications/read", { body: { semua: true } }));
      setDaftar((d) => d.map((x) => ({ ...x, dibaca: true })));
      toast("Semua notifikasi ditandai sudah dibaca");
      router.refresh();
    } catch (e) {
      galatUmum(e);
    } finally {
      setMenandai(false);
    }
  }

  async function muatLagi() {
    if (!kursor) return;
    setMemuat(true);
    try {
      const res = unwrap(
        await api.GET("/api/v1/me/notifications", { params: { query: { after: kursor, limit: 20 } } }),
      );
      setDaftar((d) => [...d, ...res.data]);
      setKursor(res.meta.kursor_berikut ?? null);
    } catch (e) {
      galatUmum(e);
    } finally {
      setMemuat(false);
    }
  }

  const jumlahBelum = daftar.filter((n) => !n.dibaca).length;
  const adaBelum = belumDibaca > 0 && jumlahBelum > 0;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-h1 max-sm:text-m-h1">Notifikasi</h1>
          <p className="text-body-m text-fg-secondary max-sm:hidden">
            Kabar terbaru tentang petisi yang Anda buat dan dukung.
          </p>
          {/* Seluler (frame W12): jumlah belum dibaca dan tautan Tandai semua dibaca di kanan. */}
          <p className="text-body-s text-fg-secondary sm:hidden">
            {jumlahBelum > 0 ? `${jumlahBelum} belum dibaca` : "Semua sudah dibaca"}
          </p>
        </div>
        {adaBelum && (
          <>
            <Button variant="outline" onClick={tandaiSemua} loading={menandai} className="max-sm:hidden">
              Tandai semua dibaca
            </Button>
            <button
              type="button"
              onClick={tandaiSemua}
              disabled={menandai}
              className="ml-auto text-label-s text-brand hover:underline disabled:opacity-50 sm:hidden"
            >
              Tandai semua dibaca
            </button>
          </>
        )}
      </div>

      {daftar.length === 0 ? (
        <div className="rounded-lg bg-white">
          <EmptyState
            ikon={<Bell />}
            judul="Belum ada notifikasi"
            keterangan="Kabar tentang petisi yang Anda buat, dukung, dan komentari akan muncul di sini."
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {daftar.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => buka(n)}
                className="flex w-full items-start gap-4 rounded-lg bg-white p-5 text-left transition-shadow hover:shadow-float max-sm:p-4"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-fg [&_svg]:size-4 [&_svg]:stroke-[1.75]">
                  {n.jenis === "hasil_pemeriksaan" && n.judul.toLowerCase().includes("tolak") ? (
                    <AlertTriangle aria-hidden />
                  ) : (
                    (IKON[n.jenis] ?? <Bell aria-hidden />)
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className={cn("text-label-m", n.dibaca ? "text-fg-secondary" : "text-fg")}>
                    {n.judul}
                  </span>
                  <span className="text-body-s text-fg-secondary">{n.isi}</span>
                  <span className="text-body-s text-fg-tertiary">
                    {waktuRelatif(n.dibuat_pada, sekarang)}
                  </span>
                </span>
                {!n.dibaca && (
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand">
                    <span className="sr-only">Belum dibaca</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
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
