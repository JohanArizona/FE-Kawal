"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, LinkIcon } from "lucide-react";
import { api } from "@/lib/api/client";
import { ApiError, pesanGalatUmum, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { Button, Input, useToast } from "@/components/ui";

/** Nilai kekuatan sandi 0..4 dan label sesuai frame SCR-P01. */
export function kekuatanSandi(s: string): { nilai: number; label: string; sah: boolean } {
  const panjang = s.length >= 12;
  const hurufAngka = /[A-Za-z]/.test(s) && /\d/.test(s);
  const sah = panjang && hurufAngka;
  if (!s) return { nilai: 0, label: "Minimal 12 karakter berisi huruf dan angka.", sah };
  if (!sah) return { nilai: 1, label: "Lemah · minimal 12 karakter berisi huruf dan angka", sah };
  const besarKecil = /[a-z]/.test(s) && /[A-Z]/.test(s);
  const simbol = /[^A-Za-z0-9]/.test(s);
  if (besarKecil && simbol) return { nilai: 4, label: "Sangat kuat", sah };
  if (besarKecil || simbol || s.length >= 16)
    return { nilai: 3, label: `Kuat · tambahkan ${simbol ? "huruf besar" : "simbol"} agar sangat kuat`, sah };
  return { nilai: 2, label: "Sedang · tambahkan huruf besar atau simbol", sah };
}

type Keadaan = "isi" | "berhasil" | "token";

type Undangan = components["schemas"]["InfoUndanganDto"];

/**
 * Form SCR-P01 Aktivasi Akun Petugas: nama dan instansi terkunci dari undangan, sandi baru + ulangi,
 * indikator kekuatan, validasi klien (minimal 12 karakter, huruf dan angka), lalu POST /api/v1/staff/activate.
 * `token` null berarti tautan tidak sah (tidak ada token atau GET membalas TOKEN_TIDAK_SAH).
 */
export function FormAktivasi({ token, undangan }: { token: string | null; undangan: Undangan | null }) {
  const toast = useToast();
  const [sandi, setSandi] = useState("");
  const [ulang, setUlang] = useState("");
  const [galat, setGalat] = useState<{ sandi?: string; ulang?: string }>({});
  const [memuat, setMemuat] = useState(false);
  const [keadaan, setKeadaan] = useState<Keadaan>(token ? "isi" : "token");
  const k = kekuatanSandi(sandi);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    const g: typeof galat = {};
    if (!k.sah) g.sandi = "Kata sandi minimal 12 karakter dan berisi huruf serta angka.";
    if (ulang !== sandi) g.ulang = "Kata sandi tidak sama.";
    setGalat(g);
    if (g.sandi || g.ulang || !token) return;

    setMemuat(true);
    try {
      unwrap(await api.POST("/api/v1/staff/activate", { body: { token, sandi } }));
      setKeadaan("berhasil");
    } catch (err) {
      if (err instanceof ApiError && err.kode === "TOKEN_TIDAK_SAH") setKeadaan("token");
      else if (err instanceof ApiError && err.kode === "VALIDASI_GAGAL")
        setGalat({ sandi: err.galatIsian().sandi ?? err.message });
      else toast(pesanGalatUmum(err), "error");
    } finally {
      setMemuat(false);
    }
  }

  if (keadaan === "berhasil") {
    return (
      <div className="flex flex-col gap-5" role="status">
        <p className="flex items-start gap-3 rounded-md bg-success-subtle p-4 text-body-s text-success [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
          <CheckCircle2 aria-hidden />
          Akun Anda sudah aktif. Masuk dengan email undangan dan kata sandi baru.
        </p>
        <Button href="/instansi/masuk" size="l" block>
          Masuk ke panel instansi
        </Button>
      </div>
    );
  }

  if (keadaan === "token") {
    return (
      <div className="flex flex-col gap-5" role="alert">
        <p className="flex items-start gap-3 rounded-md bg-brand-subtle p-4 text-body-s text-brand [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
          <LinkIcon aria-hidden />
          Tautan aktivasi tidak berlaku atau sudah kedaluwarsa. Minta Admin Kawal mengirim undangan ulang ke
          email Anda.
        </p>
        <Button href="/instansi/masuk" size="l" variant="outline" block>
          Ke halaman masuk
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-5">
      {undangan && (
        <>
          {/* Email tersembunyi membantu pengelola sandi peramban menyimpan pasangan email dan sandi. */}
          <input type="hidden" name="username" autoComplete="username" value={undangan.email} readOnly />
          <Input
            label="Nama"
            name="nama"
            value={undangan.nama}
            readOnly
            bantuan="Terkunci. Diatur oleh Admin."
          />
          <Input
            label="Instansi"
            name="instansi"
            value={undangan.instansi.nama}
            readOnly
            bantuan="Terkunci. Diatur oleh Admin."
          />
        </>
      )}
      <div className="flex flex-col gap-3">
        <Input
          label="Kata sandi baru"
          name="sandi"
          type="password"
          autoComplete="new-password"
          value={sandi}
          onChange={(e) => setSandi(e.target.value)}
          error={galat.sandi}
          required
        />
        <div aria-hidden className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={cn(
                "h-1 rounded-full",
                n <= k.nilai
                  ? k.nilai <= 1
                    ? "bg-brand"
                    : k.nilai === 2
                      ? "bg-warning"
                      : "bg-success"
                  : "bg-muted",
              )}
            />
          ))}
        </div>
        <p
          aria-live="polite"
          className={cn(
            "text-body-s",
            !sandi
              ? "text-fg-secondary"
              : k.nilai <= 1
                ? "text-brand"
                : k.nilai === 2
                  ? "text-warning-strong"
                  : "text-success",
          )}
        >
          {k.label}
        </p>
      </div>
      <Input
        label="Ulangi kata sandi"
        name="ulang"
        type="password"
        autoComplete="new-password"
        value={ulang}
        onChange={(e) => setUlang(e.target.value)}
        error={galat.ulang}
        required
      />
      <Button type="submit" size="l" block loading={memuat} className="mt-1">
        Aktifkan akun
      </Button>
    </form>
  );
}
