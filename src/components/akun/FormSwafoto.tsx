"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState, type ReactNode } from "react";
import { browser } from "react-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Eye, Info, Loader2, ScanFace } from "lucide-react";
import { Button, buttonClass } from "@/components/ui";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import bingkaiOval from "./gambar/bingkai-oval.png";
import { angkaDetail, formatJam, useGalatUmum } from "./galat";
import { JudulAkun } from "./KerangkaAkun";
import { SesiBerakhir } from "./Memuat";
import { Peringatan } from "./Peringatan";
import { bacaSesiDaftar, hapusSesiDaftar } from "./sesi";
import {
  arahKepala,
  awalLiveness,
  kontrasMata,
  majukanLiveness,
  muatFaceApi,
  opsiDeteksi,
  rasioMata,
} from "./wajah";

type Fase = "menyiapkan" | "aktif" | "mengirim" | "ditolak" | "tanpaKamera" | "gagal" | "terkunci";

const TAHAP = [
  { label: "Berkedip", ringkas: "Berkedip", instruksi: "Kedipkan mata Anda", ikon: <Eye aria-hidden /> },
  {
    label: "Menoleh ke kiri",
    ringkas: "Kiri",
    instruksi: "Menoleh ke kiri",
    ikon: <ArrowLeft aria-hidden />,
  },
  {
    label: "Menoleh ke kanan",
    ringkas: "Kanan",
    instruksi: "Menoleh ke kanan",
    ikon: <ArrowRight aria-hidden />,
  },
];

const BATAS_WAKTU_MS = 45_000;

type Diagnosis = {
  wajah: boolean;
  fps?: number;
  mata?: number;
  mataMaks?: number;
  kontras?: number;
  kontrasMaks?: number;
  tertutup?: boolean;
  toleh?: number;
  tahap?: number;
  deskriptor?: boolean;
};

/** Panel angka deteksi untuk menyetel ambang liveness (hanya tampil dengan ?debug=1). */
function PanelDiagnosis({ d }: { d: Diagnosis }) {
  const persen = (a?: number, b?: number) => (a !== undefined && b ? `${Math.round((a / b) * 100)}%` : "-");
  const baris: [string, string][] = [
    ["Wajah", d.wajah ? "terdeteksi" : "tidak terdeteksi"],
    ["Bingkai/detik", String(d.fps ?? "-")],
    [
      "Rasio mata",
      d.mata !== undefined ? `${d.mata.toFixed(3)} (${persen(d.mata, d.mataMaks)} dari puncak)` : "-",
    ],
    [
      "Kontras mata",
      d.kontras !== undefined
        ? `${d.kontras.toFixed(1)} (${persen(d.kontras, d.kontrasMaks)} dari puncak)`
        : "-",
    ],
    ["Mata dianggap tertutup", d.tertutup ? "ya" : "tidak"],
    ["Toleh", d.toleh !== undefined ? d.toleh.toFixed(3) : "-"],
    ["Tahap", d.tahap !== undefined ? `${d.tahap} dari 3` : "-"],
    ["Sidik wajah", d.deskriptor ? "sudah diambil" : "belum"],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-md bg-subtle p-3 font-mono text-body-s text-fg">
      {baris.map(([a, b]) => (
        <div key={a} className="contents">
          <dt className="text-fg-secondary">{a}</dt>
          <dd>{b}</dd>
        </div>
      ))}
    </dl>
  );
}
const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * SCR-W03 · Langkah 3 pendaftaran: swafoto dan liveness sederhana di peramban.
 * Liveness: berkedip (rasio mata turun lalu naik), menoleh ke satu sisi, lalu ke sisi sebaliknya
 * (logika di majukanLiveness, wajah.ts). Deskriptor wajah diambil sekali saat wajah cukup lurus,
 * tanpa menahan tantangan. Video tidak direkam dan tidak dikirim.
 */
export function FormSwafoto() {
  use(browser("Sesi pendaftaran disimpan di sessionStorage, kamera hanya ada di peramban."));
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [sesi, setSesi] = useState(bacaSesiDaftar);
  const video = useRef<HTMLVideoElement>(null);
  const [fase, setFase] = useState<Fase>("menyiapkan");
  const [langkah, setLangkah] = useState(0);
  const [adaWajah, setAdaWajah] = useState(false);
  const [perluLurus, setPerluLurus] = useState(false);
  const [sisa, setSisa] = useState(3);
  const [pesan, setPesan] = useState<ReactNode>(null);
  const [jamKunci, setJamKunci] = useState<string | null>(null);
  const [putaran, setPutaran] = useState(0);
  // Panel diagnosis kamera: tambahkan ?debug=1 di alamat untuk melihat angka deteksi secara langsung.
  const [debug] = useState(() => new URLSearchParams(window.location.search).has("debug"));
  const [diag, setDiag] = useState<Diagnosis>({ wajah: false });
  const idPendaftaran = sesi?.id_pendaftaran;

  useEffect(() => {
    if (!idPendaftaran) return;
    let batal = false;
    let stream: MediaStream | null = null;
    const hentikan = () => stream?.getTracks().forEach((t) => t.stop());

    async function kirim(deskriptor: number[]) {
      setFase("mengirim");
      try {
        unwrap(
          await api.POST("/api/v1/auth/register/{id}/selfie", {
            params: { path: { id: idPendaftaran! } },
            body: { deskriptor_wajah: deskriptor, liveness_lolos: true },
          }),
        );
        router.push("/daftar/otp");
      } catch (err) {
        if (batal) return;
        if (!(err instanceof ApiError)) {
          setFase("gagal");
          return galatUmum(err);
        }
        switch (err.kode) {
          case "WAJAH_TIDAK_COCOK": {
            const n = angkaDetail(err, "sisa_percobaan");
            if (n !== null) setSisa(n);
            setPesan(
              `Wajah tidak cocok dengan foto KTP-el.${n !== null ? ` Sisa percobaan ${n}.` : ""} Lepas kacamata, cari tempat yang terang, lalu coba lagi.`,
            );
            return setFase("gagal");
          }
          case "VERIFIKASI_TERKUNCI":
            setSisa(0);
            setJamKunci(formatJam(err.detail?.coba_lagi_pada));
            return setFase("terkunci");
          case "OTP_TERLALU_CEPAT":
            // Wajah cocok dan kode baru saja dikirim sebelumnya.
            return router.push("/daftar/otp");
          case "OTP_TERKUNCI": {
            const jam = formatJam(err.detail?.coba_lagi_pada);
            setPesan(jam ? `Pengiriman kode terkunci. Silakan coba lagi pukul ${jam} WIB.` : err.message);
            return setFase("gagal");
          }
          case "LAYANAN_TIDAK_TERSEDIA":
            setPesan("Layanan verifikasi sedang tidak dapat dijangkau. Coba lagi beberapa saat lagi.");
            return setFase("gagal");
          case "TIDAK_DITEMUKAN":
            hapusSesiDaftar();
            return setSesi(null);
          default:
            setFase("gagal");
            return galatUmum(err);
        }
      }
    }

    async function jalan() {
      let faceapi: Awaited<ReturnType<typeof muatFaceApi>>;
      try {
        [faceapi, stream] = await Promise.all([
          muatFaceApi(),
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          }),
        ]);
      } catch (e) {
        if (batal) return;
        const nama = e instanceof DOMException ? e.name : "";
        if (nama === "NotAllowedError" || nama === "SecurityError") return setFase("ditolak");
        if (nama === "NotFoundError" || nama === "OverconstrainedError") return setFase("tanpaKamera");
        setPesan("Kamera atau model pengenal wajah gagal dimuat. Periksa koneksi internet lalu coba lagi.");
        return setFase("gagal");
      }
      const v = video.current;
      if (batal || !v) return hentikan();
      v.srcObject = stream;
      await v.play().catch(() => {});
      setFase("aktif");

      // Pelacak ringan (224) supaya bingkai cukup rapat untuk menangkap kedipan (0,1 sampai 0,3 detik);
      // bila wajah belum ditemukan dipakai 320 supaya wajah yang agak jauh tetap terdeteksi.
      const cepat = opsiDeteksi(faceapi, 224);
      const teliti = opsiDeteksi(faceapi, 320);
      // Kanvas untuk membaca piksel area mata (sinyal kontras berkedip).
      const kanvas = document.createElement("canvas");
      const ctx = kanvas.getContext("2d", { willReadFrequently: true });
      let k = awalLiveness();
      let deskriptor: number[] | null = null;
      let wajahPertama = 0;
      let adaSebelumnya = false;
      const mulai = Date.now();
      let bingkai = 0;
      let jendela = Date.now();

      while (!batal) {
        if (Date.now() - mulai > BATAS_WAKTU_MS) {
          setPesan("Waktu habis. Pastikan wajah terlihat jelas di dalam bingkai, lalu coba lagi.");
          setFase("gagal");
          return hentikan();
        }
        const h = await faceapi.detectSingleFace(v, adaSebelumnya ? cepat : teliti).withFaceLandmarks();
        if (batal) break;
        adaSebelumnya = !!h;
        setAdaWajah(!!h);
        bingkai++;
        if (!h) {
          if (debug) setDiag((d) => ({ ...d, wajah: false }));
          await tunggu(80);
          continue;
        }
        const titik = h.landmarks.positions;
        const arah = arahKepala(titik);
        wajahPertama ||= Date.now();

        let kontras = 0;
        if (ctx && v.videoWidth) {
          if (kanvas.width !== v.videoWidth) {
            kanvas.width = v.videoWidth;
            kanvas.height = v.videoHeight;
          }
          ctx.drawImage(v, 0, 0);
          kontras = kontrasMata(ctx, titik);
        }
        const mata = rasioMata(titik);

        // Deskriptor diambil sekali saat wajah cukup lurus dan mata terbuka, tanpa menahan tantangan.
        // Kamera yang agak menyamping tetap diterima setelah 3 detik bila kemiringannya masih wajar.
        const cukupLurus =
          Math.abs(arah) < 0.15 || (Date.now() - wajahPertama > 3000 && Math.abs(arah) < 0.3);
        if (!deskriptor && !k.mataTertutup && k.tahap !== 1 && k.tahap !== 2 && cukupLurus) {
          const d = await faceapi
            .detectSingleFace(v, opsiDeteksi(faceapi, 416))
            .withFaceLandmarks()
            .withFaceDescriptor();
          if (d) deskriptor = Array.from(d.descriptor);
        }

        k = majukanLiveness(k, mata, arah, kontras);
        setLangkah(k.tahap);
        if (debug) {
          const kini = Date.now();
          const fps = kini - jendela > 0 ? Math.round((bingkai * 1000) / (kini - jendela)) : 0;
          if (kini - jendela > 2000) {
            jendela = kini;
            bingkai = 0;
          }
          setDiag({
            wajah: true,
            fps,
            mata,
            mataMaks: k.mataMaks,
            kontras,
            kontrasMaks: k.kontrasMaks,
            tertutup: k.mataTertutup,
            toleh: arah - (k.arahDasar ?? 0),
            tahap: k.tahap,
            deskriptor: !!deskriptor,
          });
        }
        setPerluLurus(k.tahap === TAHAP.length && !deskriptor);
        if (k.tahap === TAHAP.length && deskriptor) break;
        await tunggu(20);
      }

      hentikan();
      if (!batal && deskriptor && k.tahap === TAHAP.length) await kirim(deskriptor);
    }

    jalan();
    return () => {
      batal = true;
      hentikan();
    };
  }, [idPendaftaran, putaran, router, galatUmum, debug]);

  if (!sesi) return <SesiBerakhir />;

  const ulangi = () => {
    setPesan(null);
    setLangkah(0);
    setPerluLurus(false);
    setAdaWajah(false);
    setFase("menyiapkan");
    setPutaran((n) => n + 1);
  };

  const kotakGalat =
    fase === "ditolak"
      ? "Izinkan akses kamera di pengaturan peramban untuk melanjutkan verifikasi."
      : fase === "tanpaKamera"
        ? "Kamera tidak ditemukan. Gunakan perangkat yang memiliki kamera depan untuk melanjutkan verifikasi."
        : fase === "terkunci"
          ? `Verifikasi wajah gagal 3 kali. Silakan coba lagi${jamKunci ? ` pukul ${jamKunci} WIB` : " nanti"}.`
          : null;

  const instruksi =
    perluLurus && adaWajah
      ? { instruksi: "Hadapkan wajah lurus ke kamera", ikon: <ScanFace aria-hidden /> }
      : langkah < TAHAP.length && adaWajah
        ? TAHAP[langkah]
        : { instruksi: "Posisikan wajah di dalam bingkai", ikon: <ScanFace aria-hidden /> };

  return (
    <>
      <JudulAkun
        judul="Verifikasi wajah"
        deskripsi="Ikuti instruksi di layar. Kami mencocokkan wajah Anda dengan foto KTP-el."
      />

      {kotakGalat ? (
        <div
          role="alert"
          className="flex h-[380px] items-center justify-center rounded-lg border border-brand-muted bg-brand-subtle px-8 text-center text-body-m font-medium text-brand-hover sm:h-[360px]"
        >
          <p className="max-w-[360px]">{kotakGalat}</p>
        </div>
      ) : (
        <div className="relative flex h-[380px] items-center justify-center overflow-hidden rounded-lg bg-inverse sm:h-[360px]">
          <video
            ref={video}
            muted
            playsInline
            aria-label="Pratinjau kamera depan"
            className="absolute inset-0 size-full -scale-x-100 object-cover"
          />
          <Image src={bingkaiOval} alt="" width={210} height={270} className="relative" priority />
          {fase === "aktif" && (
            <p
              aria-live="polite"
              className="absolute top-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-label-s whitespace-nowrap text-fg [&_svg]:size-4 [&_svg]:stroke-[1.75]"
            >
              {instruksi.ikon}
              {instruksi.instruksi}
            </p>
          )}
          {(fase === "menyiapkan" || fase === "mengirim") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-inverse/70 text-label-s text-white">
              <Loader2 className="size-6 animate-spin stroke-[1.75]" aria-hidden />
              <span aria-live="polite">
                {fase === "menyiapkan" ? "Menyiapkan kamera…" : "Mencocokkan wajah…"}
              </span>
            </div>
          )}
        </div>
      )}

      {!kotakGalat && (
        <ol className="grid grid-cols-3 gap-3" aria-label="Tahap verifikasi wajah">
          {TAHAP.map((t, i) => {
            const selesai = i < langkah;
            const kini = i === langkah && fase === "aktif";
            return (
              <li
                key={t.label}
                aria-current={kini ? "step" : undefined}
                className={cn(
                  "flex min-w-0 items-center gap-2 rounded-md px-3 py-2.5 text-label-s [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
                  selesai && "bg-success-subtle text-fg [&_svg]:text-success",
                  kini && "bg-subtle text-fg",
                  !selesai && !kini && "border border-line text-fg-tertiary",
                )}
              >
                {selesai ? <CheckCircle2 aria-hidden /> : <Clock aria-hidden />}
                <span className="truncate sm:hidden">{t.ringkas}</span>
                <span className="truncate max-sm:hidden">{t.label}</span>
                {selesai && <span className="sr-only">, selesai</span>}
              </li>
            );
          })}
        </ol>
      )}

      {pesan && fase === "gagal" && <Peringatan>{pesan}</Peringatan>}

      {debug && fase === "aktif" && <PanelDiagnosis d={diag} />}

      <p className="flex items-start gap-2 text-body-s text-fg-secondary">
        <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75] max-sm:hidden" aria-hidden />
        {fase === "terkunci"
          ? "Sisa percobaan 0 dari 3"
          : `Sisa percobaan: ${sisa}. Setelah 3 kali gagal, verifikasi terkunci 15 menit.`}
      </p>

      {(fase === "gagal" || fase === "ditolak" || fase === "tanpaKamera") && (
        <Button size="l" block onClick={ulangi}>
          Coba lagi
        </Button>
      )}
      {fase === "terkunci" && (
        <Link href="/daftar/ktp" className={buttonClass({ variant: "outline", size: "l", block: true })}>
          Kirim ulang foto KTP-el
        </Link>
      )}

      <p className="flex items-start gap-2.5 rounded-md bg-subtle p-3.5 text-body-s text-fg-secondary">
        <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
        Wajah tidak cocok? Lepas kacamata dan cari tempat yang terang.
      </p>
    </>
  );
}
