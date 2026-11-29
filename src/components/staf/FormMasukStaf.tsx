"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { formatJam, useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { AREA_STAF, JudulKartu, KepalaKartu, type DasarStaf } from "./KerangkaStaf";
import { simpanMasukStaf } from "./sesiStaf";

/**
 * SCR-A01 · Masuk staf langkah 1 (email + sandi). Dipakai Admin (/admin) dan Petugas (/instansi).
 * Berhasil -> 202 dan OTP dikirim -> {dasar}/otp.
 */
export function FormMasukStaf({ dasar, lanjut }: { dasar: DasarStaf; lanjut?: string }) {
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const area = AREA_STAF[dasar];
  const [galat, setGalat] = useState<{ email?: string; sandi?: string }>({});
  const [peringatan, setPeringatan] = useState<ReactNode>(null);
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const sandi = String(f.get("sandi") ?? "");
    const g = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Masukkan alamat email yang benar.",
      sandi: sandi ? undefined : "Masukkan kata sandi.",
    };
    setGalat(g);
    setPeringatan(null);
    if (g.email || g.sandi) return;

    setMengirim(true);
    try {
      unwrap(await api.POST("/api/v1/staff/login", { body: { email, sandi } }));
      simpanMasukStaf(email, sandi, lanjut);
      router.push(`${dasar}/otp${lanjut ? `?lanjut=${encodeURIComponent(lanjut)}` : ""}`);
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      switch (err.kode) {
        case "KREDENSIAL_SALAH":
          return setGalat({ sandi: "Email atau kata sandi salah." });
        case "AKUN_TERKUNCI": {
          const jam = formatJam(err.detail?.sampai);
          return setPeringatan(
            `Akun terkunci karena 5 kali salah memasukkan kata sandi. Coba lagi${jam ? ` pukul ${jam} WIB` : " dalam 30 menit"}.`,
          );
        }
        case "AKSES_DITOLAK":
          return setPeringatan("Akun ini tidak aktif. Hubungi Admin Kawal untuk mengaktifkannya kembali.");
        case "OTP_TERKUNCI": {
          const jam = formatJam(err.detail?.coba_lagi_pada);
          return setPeringatan(jam ? `Verifikasi terkunci. Coba lagi pukul ${jam} WIB.` : err.message);
        }
        case "OTP_TERLALU_CEPAT":
        case "BATAS_LAJU":
          return setPeringatan(err.message);
        case "VALIDASI_GAGAL":
          return setGalat(err.galatIsian());
        default:
          return galatUmum(err);
      }
    }
  }

  return (
    <>
      <KepalaKartu label={area.label} />
      <JudulKartu
        judul={`Masuk sebagai ${area.label}`}
        deskripsi={
          dasar === "/admin"
            ? "Gunakan email dan kata sandi akun Admin Kawal."
            : "Gunakan email dinas dan kata sandi akun Petugas instansi."
        }
      />
      <form noValidate onSubmit={kirim} className="flex flex-col gap-6">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          error={galat.email}
          onChange={() => galat.email && setGalat((g) => ({ ...g, email: undefined }))}
          required
        />
        <div className="flex flex-col gap-3">
          <Input
            label="Kata sandi"
            name="sandi"
            type="password"
            autoComplete="current-password"
            error={galat.sandi}
            onChange={() => galat.sandi && setGalat((g) => ({ ...g, sandi: undefined }))}
            required
          />
          <Link href={`${dasar}/lupa-sandi`} className="self-end text-label-s text-brand hover:underline">
            Lupa kata sandi?
          </Link>
        </div>
        {peringatan && <Peringatan>{peringatan}</Peringatan>}
        <Button type="submit" size="l" block loading={mengirim}>
          Masuk
        </Button>
      </form>
      <p className="flex items-start gap-2 rounded-md bg-subtle p-3 text-body-s text-fg-secondary">
        <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
        Setelah 5 kali salah, akun terkunci selama 30 menit.
      </p>
    </>
  );
}
