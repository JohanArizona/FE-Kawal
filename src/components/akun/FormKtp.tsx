"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { browser } from "react-dom";
import { Check, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import ktpContoh from "./gambar/ktp-contoh.png";
import { formatJam, useGalatUmum } from "./galat";
import { JudulAkun } from "./KerangkaAkun";
import { SesiBerakhir } from "./Memuat";
import { bacaTeks, siapkanGambar, uraiKtp } from "./ocr";
import { Peringatan } from "./Peringatan";
import { bacaSesiDaftar, hapusSesiDaftar } from "./sesi";
import { deskriptorDari } from "./wajah";

const TIPS = [
  "Seluruh sisi KTP-el terlihat, tidak terpotong",
  "Tulisan terbaca jelas, tanpa pantulan cahaya",
  "Gunakan KTP-el asli, bukan fotokopi",
];

const JENIS_FOTO = ["image/jpeg", "image/png"];

type Tahap = "pilih" | "memproses" | "berhasil";

function muatGambar(src: string) {
  return new Promise<HTMLImageElement>((ok, gagal) => {
    const img = new window.Image();
    img.onload = () => ok(img);
    img.onerror = () => gagal(new Error("Foto tidak dapat dibuka."));
    img.src = src;
  });
}

/**
 * SCR-W02 · Langkah 2 pendaftaran. OCR (Tesseract.js) membaca NIK dan nama, face-api membuat
 * deskriptor wajah pada foto KTP-el. FOTO TIDAK DIKIRIM. Server hanya menerima teks dan 128 angka.
 */
export function FormKtp() {
  use(browser("Sesi pendaftaran disimpan di sessionStorage."));
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [sesi, setSesi] = useState(bacaSesiDaftar);
  const [foto, setFoto] = useState<string | null>(null);
  const [tahap, setTahap] = useState<Tahap>("pilih");
  const [status, setStatus] = useState("");
  const [pesan, setPesan] = useState<ReactNode>(null);
  const kamera = useRef<HTMLInputElement>(null);
  const berkas = useRef<HTMLInputElement>(null);

  // Lepaskan object URL foto saat diganti atau halaman ditinggalkan.
  useEffect(() => () => void (foto && URL.revokeObjectURL(foto)), [foto]);

  if (!sesi) return <SesiBerakhir />;
  const idPendaftaran = sesi.id_pendaftaran;

  function pilih(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!JENIS_FOTO.includes(f.type)) {
      setPesan("Gunakan foto berformat JPG atau PNG.");
      return;
    }
    setPesan(null);
    setTahap("pilih");
    setFoto(URL.createObjectURL(f));
  }

  async function periksa() {
    if (!foto) {
      setPesan("Ambil foto atau unggah file KTP-el terlebih dahulu.");
      return;
    }
    setPesan(null);
    setTahap("memproses");
    try {
      const img = await muatGambar(foto);
      setStatus("Membaca NIK dan nama…");
      const { nik, nama } = uraiKtp(await bacaTeks(siapkanGambar(img)));
      if (!nik || !nama) {
        setTahap("pilih");
        setPesan(
          !nik
            ? "NIK pada foto tidak terbaca. Foto ulang KTP-el dengan tips di bawah."
            : "Nama pada foto tidak terbaca. Foto ulang KTP-el dengan tips di bawah.",
        );
        return;
      }
      setStatus("Mendeteksi foto wajah pada KTP-el…");
      const deskriptor = await deskriptorDari(img);
      if (!deskriptor) {
        setTahap("pilih");
        setPesan("Foto wajah pada KTP-el tidak terdeteksi. Pastikan seluruh KTP-el terlihat jelas.");
        return;
      }
      setStatus("Mencocokkan dengan data diri…");
      unwrap(
        await api.POST("/api/v1/auth/register/{id}/id-card", {
          params: { path: { id: idPendaftaran } },
          body: { nik, nama, deskriptor_wajah: deskriptor },
        }),
      );
      setTahap("berhasil");
      router.push("/daftar/swafoto");
    } catch (err) {
      setTahap("pilih");
      if (!(err instanceof ApiError)) {
        // Galat memuat library/model atau foto rusak, bukan galat API.
        return setPesan("Foto tidak dapat diproses. Periksa koneksi internet lalu coba lagi.");
      }
      switch (err.kode) {
        case "OCR_TIDAK_COCOK":
          return setPesan(
            "NIK atau nama pada foto tidak cocok dengan data yang Anda isi. Foto ulang KTP-el dengan tips di bawah.",
          );
        case "TIDAK_DITEMUKAN":
          hapusSesiDaftar();
          return setSesi(null);
        case "VERIFIKASI_TERKUNCI": {
          const jam = formatJam(err.detail?.coba_lagi_pada);
          return setPesan(jam ? `Verifikasi terkunci. Silakan coba lagi pukul ${jam} WIB.` : err.message);
        }
        case "VALIDASI_GAGAL":
          return setPesan(Object.values(err.galatIsian())[0] ?? err.message);
        case "BATAS_LAJU":
          return setPesan(err.message);
        default:
          return galatUmum(err);
      }
    }
  }

  const memproses = tahap === "memproses";

  return (
    <>
      <JudulAkun
        judul="Foto KTP-el Anda"
        deskripsi="Letakkan KTP-el di permukaan datar dengan cahaya cukup. Sistem membaca NIK dan nama secara otomatis."
      />

      <div className="relative flex flex-col items-center justify-center gap-3 rounded-lg bg-subtle px-4 py-[30px]">
        <div className="relative flex aspect-[380/240] w-full max-w-[380px] items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-line-focus p-1.5">
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau object URL lokal, tidak perlu next/image
            <img
              src={foto}
              alt="Pratinjau foto KTP-el Anda"
              className="size-full rounded-sm object-contain"
            />
          ) : (
            <Image
              src={ktpContoh}
              alt="Contoh posisi KTP-el di dalam bingkai"
              className="h-auto w-full rounded-md"
              sizes="360px"
              priority
            />
          )}
          {memproses && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 text-label-s text-fg">
              <Loader2 className="size-6 animate-spin stroke-[1.75]" aria-hidden />
              <span aria-live="polite">{status}</span>
            </div>
          )}
        </div>
        {tahap === "berhasil" && (
          <p className="flex items-center gap-1.5 rounded-full bg-success-subtle px-3 py-1.5 text-label-s text-success">
            <CheckCircle2 className="size-3.5 stroke-[1.75]" aria-hidden />
            KTP-el terdeteksi · NIK terbaca
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <Button
          variant="dark"
          size="l"
          className="flex-1"
          disabled={memproses}
          onClick={() => kamera.current?.click()}
        >
          Ambil foto
        </Button>
        <Button
          variant="outline"
          size="l"
          className="flex-1"
          disabled={memproses}
          onClick={() => berkas.current?.click()}
        >
          Unggah file
        </Button>
        <input
          ref={kamera}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={pilih}
        />
        <input
          ref={berkas}
          type="file"
          accept={JENIS_FOTO.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={pilih}
        />
      </div>

      {pesan && <Peringatan>{pesan}</Peringatan>}

      <div className="flex flex-col gap-2 rounded-md border border-line p-4">
        <p className="text-label-s text-fg">Tips agar cepat terverifikasi</p>
        <ul className="flex flex-col gap-2">
          {TIPS.map((t) => (
            <li key={t} className="flex items-center gap-2 text-body-s text-fg-secondary">
              <Check className="size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <Button size="l" block loading={memproses || tahap === "berhasil"} onClick={periksa}>
        {memproses ? "Memeriksa foto…" : "Periksa foto"}
      </Button>
    </>
  );
}
