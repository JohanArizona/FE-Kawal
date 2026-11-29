"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { Button, OtpInput, useToast } from "@/components/ui";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { angkaDetail, formatJam, useGalatUmum } from "./galat";
import { Peringatan } from "./Peringatan";
import { hapusSesiDaftar, hapusSesiMasuk } from "./sesi";

const JEDA_KIRIM_ULANG = 60;
const MAKS_PERCOBAAN = 3;

const mmss = (detik: number) => `${Math.floor(detik / 60)}:${String(detik % 60).padStart(2, "0")}`;

/**
 * Isian 6 digit OTP dengan hitung mundur kirim ulang (SCR-W04, dan langkah kedua SCR-W05).
 * tujuan "daftar" membuat akun (201), tujuan "masuk_warga" memulai sesi (200).
 * Setelah berhasil, kembali ke `lanjut` (dibuat proxy) atau ke Beranda.
 */
export function FormOtp({
  tujuan,
  email,
  idPendaftaran,
  lanjut,
  onSesiBerakhir,
}: {
  tujuan: "daftar" | "masuk_warga";
  email: string;
  idPendaftaran?: string;
  lanjut?: string;
  /** Pendaftaran tidak ditemukan atau kedaluwarsa (404). */
  onSesiBerakhir: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [kode, setKode] = useState("");
  const [sisaDetik, setSisaDetik] = useState(JEDA_KIRIM_ULANG);
  const [sisaPercobaan, setSisaPercobaan] = useState(MAKS_PERCOBAAN);
  const [galat, setGalat] = useState<string | null>(null);
  const [peringatan, setPeringatan] = useState<ReactNode>(null);
  const [terkunci, setTerkunci] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const [mengirimUlang, setMengirimUlang] = useState(false);

  useEffect(() => {
    if (sisaDetik <= 0) return;
    const t = setTimeout(() => setSisaDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [sisaDetik]);

  const hrefMasuk = lanjut ? `/masuk?lanjut=${encodeURIComponent(lanjut)}` : "/masuk";

  function kunci(e: ApiError) {
    const jam = formatJam(e.detail?.coba_lagi_pada);
    setTerkunci(true);
    setSisaPercobaan(0);
    setGalat(null);
    setPeringatan(
      jam ? `Kode salah 3 kali. Verifikasi dikunci, silakan coba lagi pukul ${jam} WIB.` : e.message,
    );
  }

  async function verifikasi(e: FormEvent) {
    e.preventDefault();
    if (kode.length !== 6) {
      setGalat("Masukkan 6 digit kode dari email.");
      return;
    }
    setMengirim(true);
    setGalat(null);
    setPeringatan(null);
    try {
      unwrap(
        await api.POST("/api/v1/auth/otp/verify", {
          body: { email, kode, tujuan, id_pendaftaran: idPendaftaran ?? null },
        }),
      );
      if (tujuan === "daftar") {
        hapusSesiDaftar();
        toast("Akun berhasil dibuat. Selamat datang di Kawal.");
      } else {
        hapusSesiMasuk();
      }
      router.replace(lanjut ?? "/");
      router.refresh();
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      switch (err.kode) {
        case "OTP_SALAH": {
          const sisa = angkaDetail(err, "sisa_percobaan");
          if (sisa !== null) setSisaPercobaan(sisa);
          setKode("");
          return setGalat("Kode salah. Periksa kembali kode di email Anda.");
        }
        case "OTP_KEDALUWARSA":
          setKode("");
          setSisaDetik(0);
          return setGalat("Kode sudah kedaluwarsa. Kirim ulang kode untuk mendapatkan kode baru.");
        case "OTP_TERKUNCI":
          return kunci(err);
        case "TIDAK_DITEMUKAN":
          return onSesiBerakhir();
        case "NIK_TERDAFTAR":
        case "EMAIL_TERPAKAI":
          return setPeringatan(
            <>
              {err.message}{" "}
              <Link href={hrefMasuk} className="font-semibold underline underline-offset-2">
                Masuk ke akun Anda
              </Link>
            </>,
          );
        case "VALIDASI_GAGAL":
          return setGalat(err.galatIsian().kode ?? err.message);
        default:
          return galatUmum(err);
      }
    }
  }

  async function kirimUlang() {
    setMengirimUlang(true);
    setGalat(null);
    try {
      unwrap(
        await api.POST("/api/v1/auth/otp/send", {
          body: { email, tujuan, id_pendaftaran: idPendaftaran ?? null },
        }),
      );
      setKode("");
      setSisaDetik(JEDA_KIRIM_ULANG);
      toast(
        tujuan === "daftar" ? "Kode baru sudah dikirim." : "Jika email terdaftar, kode baru sudah dikirim.",
      );
    } catch (err) {
      if (!(err instanceof ApiError)) return galatUmum(err);
      if (err.kode === "OTP_TERLALU_CEPAT") {
        setSisaDetik(JEDA_KIRIM_ULANG);
        return setGalat("Tunggu 60 detik sebelum meminta kode baru.");
      }
      if (err.kode === "OTP_TERKUNCI") return kunci(err);
      if (err.kode === "TIDAK_DITEMUKAN") return onSesiBerakhir();
      galatUmum(err);
    } finally {
      setMengirimUlang(false);
    }
  }

  return (
    <form noValidate onSubmit={verifikasi} className="flex flex-col gap-5 lg:gap-6">
      <div className="flex flex-col gap-2">
        <fieldset disabled={terkunci} className="contents">
          <OtpInput
            value={kode}
            onChange={(k) => {
              setKode(k);
              if (galat) setGalat(null);
            }}
            error={!!galat}
          />
        </fieldset>
        {galat && (
          <p role="alert" className="text-body-s text-brand">
            {galat}
          </p>
        )}
      </div>

      {!terkunci && (
        <p className="flex items-center gap-1.5 text-body-s text-fg-secondary" aria-live="polite">
          <Clock className="size-4 shrink-0 stroke-[1.75]" aria-hidden />
          {sisaDetik > 0 ? (
            <>
              Kirim ulang kode dalam <span className="text-label-s text-fg">{mmss(sisaDetik)}</span>
            </>
          ) : (
            <>
              Belum menerima kode?
              <button
                type="button"
                onClick={kirimUlang}
                disabled={mengirimUlang}
                className="text-label-s text-brand hover:underline disabled:opacity-50"
              >
                {mengirimUlang ? "Mengirim…" : "Kirim ulang kode"}
              </button>
            </>
          )}
        </p>
      )}

      {peringatan && <Peringatan>{peringatan}</Peringatan>}

      <Button type="submit" size="l" block loading={mengirim} disabled={terkunci}>
        Verifikasi
      </Button>

      <p className="text-body-s text-fg-tertiary">
        Sisa percobaan {sisaPercobaan} dari {MAKS_PERCOBAAN}. Salah 3 kali, verifikasi dikunci 15 menit.
      </p>
    </form>
  );
}
