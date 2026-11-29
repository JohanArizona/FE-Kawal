"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, buttonClass, Input, useToast } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { JudulKartu, KepalaKartu, type DasarStaf } from "./KerangkaStaf";
import { periksaSandi } from "./sesiStaf";

/**
 * SCR-A09b · Kata sandi baru (langkah 2 dari 2), dari tautan email `?token=`.
 * Juga dipakai untuk aktivasi Petugas (SCR-P01) dengan mode="aktivasi" -> POST /staff/activate.
 */
export function FormSandiBaru({
  dasar,
  token,
  mode = "atur-ulang",
}: {
  dasar: DasarStaf;
  token: string | undefined;
  mode?: "atur-ulang" | "aktivasi";
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [galat, setGalat] = useState<{ sandi?: string; ulangi?: string }>({});
  const [tokenSalah, setTokenSalah] = useState(!token);
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const sandi = String(f.get("sandi") ?? "");
    const ulangi = String(f.get("ulangi") ?? "");
    const g = {
      sandi: periksaSandi(sandi),
      ulangi: sandi === ulangi ? undefined : "Kata sandi tidak sama.",
    };
    setGalat(g);
    if (g.sandi || g.ulangi || !token) return;

    setMengirim(true);
    try {
      const path = mode === "aktivasi" ? "/api/v1/staff/activate" : "/api/v1/staff/reset-password";
      unwrap(await api.POST(path, { body: { token, sandi } }));
      toast(mode === "aktivasi" ? "Akun aktif. Silakan masuk." : "Kata sandi diganti. Silakan masuk.");
      router.replace(`${dasar}/masuk`);
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      if (err.kode === "TOKEN_TIDAK_SAH") return setTokenSalah(true);
      if (err.kode === "VALIDASI_GAGAL") return setGalat({ sandi: err.galatIsian().sandi ?? err.message });
      galatUmum(err);
    }
  }

  if (tokenSalah) {
    return (
      <>
        <KepalaKartu label="Langkah 2 dari 2" nada="langkah" />
        <JudulKartu
          judul="Tautan tidak berlaku"
          deskripsi="Tautan sudah dipakai, salah, atau lewat 30 menit."
        />
        <Peringatan>Minta tautan baru untuk membuat kata sandi.</Peringatan>
        <Link href={`${dasar}/lupa-sandi`} className={buttonClass({ size: "l", block: true })}>
          Minta tautan baru
        </Link>
      </>
    );
  }

  return (
    <>
      <KepalaKartu label={mode === "aktivasi" ? "Aktivasi akun" : "Langkah 2 dari 2"} nada="langkah" />
      <JudulKartu
        judul={mode === "aktivasi" ? "Buat kata sandi akun" : "Buat kata sandi baru"}
        deskripsi="Tautan berlaku 30 menit. Gunakan minimal 12 karakter berisi huruf dan angka."
      />
      <form noValidate onSubmit={kirim} className="flex flex-col gap-6">
        <Input
          label="Kata sandi baru"
          name="sandi"
          type="password"
          autoComplete="new-password"
          minLength={12}
          error={galat.sandi}
          onChange={() => galat.sandi && setGalat((g) => ({ ...g, sandi: undefined }))}
          required
        />
        <Input
          label="Ulangi kata sandi"
          name="ulangi"
          type="password"
          autoComplete="new-password"
          error={galat.ulangi}
          onChange={() => galat.ulangi && setGalat((g) => ({ ...g, ulangi: undefined }))}
          required
        />
        <Button type="submit" size="l" block loading={mengirim}>
          Simpan kata sandi
        </Button>
      </form>
    </>
  );
}
