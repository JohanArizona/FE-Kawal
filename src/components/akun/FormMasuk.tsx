"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { useGalatUmum } from "./galat";
import { simpanSesiMasuk } from "./sesi";

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * SCR-W05 · Masuk warga tanpa kata sandi.
 * Kirim OTP selalu dibalas 202 walau email tidak terdaftar, jadi langsung lanjut ke halaman kode.
 */
export function FormMasuk({ lanjut }: { lanjut?: string }) {
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [galat, setGalat] = useState<string>();
  const [mengirim, setMengirim] = useState(false);

  const q = lanjut ? `?lanjut=${encodeURIComponent(lanjut)}` : "";

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!POLA_EMAIL.test(email)) {
      setGalat("Masukkan alamat email yang benar.");
      e.currentTarget.querySelector("input")?.focus();
      return;
    }
    setMengirim(true);
    try {
      unwrap(await api.POST("/api/v1/auth/otp/send", { body: { email, tujuan: "masuk_warga" } }));
      simpanSesiMasuk({ email, lanjut });
      router.push(`/masuk/otp${q}`);
    } catch (err) {
      setMengirim(false);
      if (err instanceof ApiError && err.kode === "VALIDASI_GAGAL") {
        return setGalat(err.galatIsian().email ?? err.message);
      }
      if (err instanceof ApiError && err.kode === "BATAS_LAJU") return setGalat(err.message);
      galatUmum(err);
    }
  }

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-5 lg:gap-6">
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="nama@email.com"
        error={galat}
        onChange={() => galat && setGalat(undefined)}
        required
      />
      <Button type="submit" size="l" block loading={mengirim} iconRight={<ArrowRight aria-hidden />}>
        Kirim kode
      </Button>
      <div className="flex items-center gap-3 text-body-s text-fg-tertiary" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        atau
        <span className="h-px flex-1 bg-line" />
      </div>
      <p className="flex justify-center gap-1.5 text-body-s text-fg-secondary">
        Belum punya akun?
        <Link href={`/daftar${q}`} className="self-center text-label-s text-brand hover:underline">
          Daftar dengan KTP-el
        </Link>
      </p>
    </form>
  );
}
