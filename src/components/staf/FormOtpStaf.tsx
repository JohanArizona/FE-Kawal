"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import { browser } from "react-dom";
import { Clock } from "lucide-react";
import { Button, buttonClass, OtpInput, useToast } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { angkaDetail, formatJam, useGalatUmum } from "@/components/akun/galat";
import { samarkanEmail } from "@/components/akun/sesi";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { AREA_STAF, JudulKartu, KepalaKartu, type DasarStaf } from "./KerangkaStaf";
import { bacaMasukStaf, hapusMasukStaf, sandiUntuk } from "./sesiStaf";

const JEDA = 60;
const mmss = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

/**
 * SCR-A02 · Verifikasi dua langkah staf. Setelah berhasil, peran dicek terhadap area:
 * akun Petugas yang masuk lewat /admin (atau sebaliknya) diarahkan ke area yang benar.
 */
export function FormOtpStaf({ dasar, lanjut }: { dasar: DasarStaf; lanjut?: string }) {
  use(browser("Email masuk staf disimpan di sessionStorage."));
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [sesi] = useState(bacaMasukStaf);
  const [kode, setKode] = useState("");
  const [sisaDetik, setSisaDetik] = useState(JEDA);
  const [galat, setGalat] = useState<string | null>(null);
  const [peringatan, setPeringatan] = useState<string | null>(null);
  const [terkunci, setTerkunci] = useState(false);
  const [mengirim, setMengirim] = useState(false);
  const [mengirimUlang, setMengirimUlang] = useState(false);

  useEffect(() => {
    if (sisaDetik <= 0) return;
    const t = setTimeout(() => setSisaDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [sisaDetik]);

  if (!sesi) {
    return (
      <>
        <KepalaKartu label={AREA_STAF[dasar].label} />
        <Peringatan>Sesi masuk sudah berakhir. Silakan masukkan email dan kata sandi lagi.</Peringatan>
        <Link href={`${dasar}/masuk`} className={buttonClass({ size: "l", block: true })}>
          Kembali ke Masuk
        </Link>
      </>
    );
  }
  const email = sesi.email;
  const tujuan = lanjut ?? sesi.lanjut;

  function kunci(e: ApiError) {
    const jam = formatJam(e.detail?.coba_lagi_pada);
    setTerkunci(true);
    setGalat(null);
    setPeringatan(jam ? `Kode salah 3 kali. Verifikasi dikunci, coba lagi pukul ${jam} WIB.` : e.message);
  }

  async function verifikasi(e: FormEvent) {
    e.preventDefault();
    if (kode.length !== 6) return setGalat("Masukkan 6 digit kode dari email.");
    setMengirim(true);
    setGalat(null);
    setPeringatan(null);
    try {
      const profil = unwrap(await api.POST("/api/v1/staff/otp", { body: { email, kode } }));
      hapusMasukStaf();
      const benar = profil.peran === "admin" ? "/admin" : "/instansi";
      router.replace(benar === dasar ? (tujuan ?? dasar) : benar);
      router.refresh();
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      switch (err.kode) {
        case "OTP_SALAH": {
          const sisa = angkaDetail(err, "sisa_percobaan");
          setKode("");
          return setGalat(`Kode salah.${sisa !== null ? ` Sisa percobaan ${sisa}.` : ""}`);
        }
        case "OTP_KEDALUWARSA":
          setKode("");
          setSisaDetik(0);
          return setGalat("Kode sudah kedaluwarsa. Kirim ulang kode untuk mendapatkan kode baru.");
        case "OTP_TERKUNCI":
          return kunci(err);
        case "AKSES_DITOLAK":
          return setPeringatan("Akun ini tidak aktif. Hubungi Admin Kawal.");
        case "VALIDASI_GAGAL":
          return setGalat(err.galatIsian().kode ?? err.message);
        default:
          return galatUmum(err);
      }
    }
  }

  async function kirimUlang() {
    const sandi = sandiUntuk(email);
    if (!sandi) {
      toast("Masukkan kata sandi lagi untuk menerima kode baru.", "info");
      return router.push(`${dasar}/masuk`);
    }
    setMengirimUlang(true);
    try {
      unwrap(await api.POST("/api/v1/staff/login", { body: { email, sandi } }));
      setKode("");
      setSisaDetik(JEDA);
      toast("Kode baru sudah dikirim.");
    } catch (err) {
      if (err instanceof ApiError && err.kode === "OTP_TERLALU_CEPAT") {
        setSisaDetik(JEDA);
        setGalat("Tunggu 60 detik sebelum meminta kode baru.");
      } else if (err instanceof ApiError && err.kode === "OTP_TERKUNCI") {
        kunci(err);
      } else galatUmum(err);
    } finally {
      setMengirimUlang(false);
    }
  }

  return (
    <>
      <KepalaKartu label={AREA_STAF[dasar].label} />
      <JudulKartu
        judul="Verifikasi dua langkah"
        deskripsi={`Masukkan 6 digit kode yang dikirim ke ${samarkanEmail(email)}.`}
      />
      <form noValidate onSubmit={verifikasi} className="flex flex-col gap-6">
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
              <button
                type="button"
                onClick={kirimUlang}
                disabled={mengirimUlang}
                className="text-label-s text-brand hover:underline disabled:opacity-50"
              >
                {mengirimUlang ? "Mengirim…" : "Kirim ulang kode"}
              </button>
            )}
          </p>
        )}
        {peringatan && <Peringatan>{peringatan}</Peringatan>}
        <Button type="submit" size="l" block loading={mengirim} disabled={terkunci}>
          Verifikasi
        </Button>
      </form>
    </>
  );
}
