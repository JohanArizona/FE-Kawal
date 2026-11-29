"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { JudulKartu, KepalaKartu, type DasarStaf } from "./KerangkaStaf";

/**
 * SCR-A09 · Lupa sandi staf, langkah 1 dari 2. Server selalu membalas 202 (anti-enumerasi),
 * jadi pesan sesudahnya selalu netral.
 */
export function FormLupaSandi({ dasar }: { dasar: DasarStaf }) {
  const galatUmum = useGalatUmum();
  const [galat, setGalat] = useState<string>();
  const [terkirim, setTerkirim] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setGalat("Masukkan alamat email yang benar.");
    setMengirim(true);
    try {
      unwrap(await api.POST("/api/v1/staff/forgot-password", { body: { email } }));
      setTerkirim(true);
    } catch (err) {
      if (err instanceof ApiError && err.kode === "BATAS_LAJU") setGalat(err.message);
      else galatUmum(err);
    } finally {
      setMengirim(false);
    }
  }

  const kembali = (
    <Link href={`${dasar}/masuk`} className="text-label-s text-brand hover:underline">
      Kembali masuk
    </Link>
  );

  if (terkirim) {
    return (
      <>
        <KepalaKartu label="Langkah 1 dari 2" nada="langkah" />
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success-subtle text-success">
          <MailCheck className="size-6 stroke-[1.75]" aria-hidden />
        </span>
        <JudulKartu
          judul="Periksa email Anda"
          deskripsi="Jika email terdaftar sebagai staf aktif, tautan untuk membuat kata sandi baru sudah dikirim. Tautan berlaku 30 menit."
        />
        <p className="text-body-s text-fg-secondary">
          Tidak menerima email? Periksa folder spam atau{" "}
          <button
            type="button"
            onClick={() => setTerkirim(false)}
            className="text-label-s text-brand hover:underline"
          >
            kirim ulang
          </button>
          .
        </p>
        {kembali}
      </>
    );
  }

  return (
    <>
      <KepalaKartu label="Langkah 1 dari 2" nada="langkah" />
      <JudulKartu
        judul="Atur ulang kata sandi"
        deskripsi="Masukkan email akun Anda. Kami kirim tautan untuk membuat kata sandi baru."
      />
      <form noValidate onSubmit={kirim} className="flex flex-col gap-6">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          error={galat}
          onChange={() => galat && setGalat(undefined)}
          required
        />
        <Button type="submit" size="l" block loading={mengirim}>
          Kirim tautan
        </Button>
      </form>
      <div className="flex items-center justify-between gap-3">
        <span className="text-body-s text-fg-secondary">Ingat kata sandi?</span>
        {kembali}
      </div>
    </>
  );
}
