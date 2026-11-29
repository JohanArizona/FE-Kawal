"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button, Checkbox, Input, Select } from "@/components/ui";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import { formatJam, useGalatUmum } from "./galat";
import { Peringatan } from "./Peringatan";
import { simpanSesiDaftar } from "./sesi";

type Isian = "nik" | "nama" | "tanggal_lahir" | "jenis_kelamin" | "email" | "persetujuan";
type Galat = Partial<Record<Isian, string>>;

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "3201041292030004" -> "3201 0412 9203 0004" supaya mudah dicocokkan dengan KTP-el. */
const kelompokkanNik = (digit: string) => digit.replace(/(\d{4})(?=\d)/g, "$1 ");

function periksaNik(nik: string) {
  return /^\d{16}$/.test(nik) ? undefined : "NIK harus 16 digit angka.";
}

/** SCR-W01 · Langkah 1 pendaftaran: data diri sesuai KTP-el. */
export function FormDaftar({ lanjut }: { lanjut?: string }) {
  const router = useRouter();
  const galatUmum = useGalatUmum();
  const [nik, setNik] = useState("");
  const [galat, setGalat] = useState<Galat>({});
  const [peringatan, setPeringatan] = useState<ReactNode>(null);
  const [mengirim, setMengirim] = useState(false);

  const hrefMasuk = lanjut ? `/masuk?lanjut=${encodeURIComponent(lanjut)}` : "/masuk";
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  const ubah = (isian: Isian) => () => galat[isian] && setGalat((g) => ({ ...g, [isian]: undefined }));

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const data = {
      nik,
      nama: String(f.get("nama") ?? "").trim(),
      tanggal_lahir: String(f.get("tanggal_lahir") ?? ""),
      jenis_kelamin: String(f.get("jenis_kelamin") ?? "") as "L" | "P",
      email: String(f.get("email") ?? "").trim(),
      persetujuan: f.get("persetujuan") === "on",
    };

    const g: Galat = {
      nik: periksaNik(data.nik),
      nama: data.nama ? undefined : "Nama wajib diisi sesuai KTP-el.",
      tanggal_lahir: data.tanggal_lahir ? undefined : "Tanggal lahir wajib diisi.",
      jenis_kelamin: data.jenis_kelamin ? undefined : "Pilih jenis kelamin.",
      email: POLA_EMAIL.test(data.email) ? undefined : "Masukkan alamat email yang benar.",
      persetujuan: data.persetujuan ? undefined : "Centang persetujuan untuk melanjutkan.",
    };
    setPeringatan(null);
    setGalat(g);
    const pertama = (Object.keys(g) as Isian[]).find((k) => g[k]);
    if (pertama) {
      (form.elements.namedItem(pertama) as HTMLElement | null)?.focus();
      return;
    }

    setMengirim(true);
    try {
      const hasil = unwrap(await api.POST("/api/v1/auth/register", { body: data }));
      simpanSesiDaftar({ ...hasil, email: data.email, lanjut, nik: data.nik, nama: data.nama });
      router.push("/daftar/ktp");
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      switch (err.kode) {
        case "VALIDASI_GAGAL":
          return setGalat(err.galatIsian());
        case "NIK_FORMAT_SALAH":
        case "NIK_TIDAK_COCOK":
          return setGalat({ nik: err.message });
        case "EMAIL_TERPAKAI":
          return setGalat({ email: err.message });
        case "NIK_TERDAFTAR":
          return setPeringatan(
            <>
              {err.message}{" "}
              <Link href={hrefMasuk} className="font-semibold underline underline-offset-2">
                Masuk ke akun Anda
              </Link>
            </>,
          );
        case "VERIFIKASI_TERKUNCI": {
          const jam = formatJam(err.detail?.coba_lagi_pada);
          return setPeringatan(
            jam ? `Verifikasi untuk NIK ini terkunci. Silakan coba lagi pukul ${jam} WIB.` : err.message,
          );
        }
        case "BATAS_LAJU":
          return setPeringatan(err.message);
        default:
          return galatUmum(err);
      }
    }
  }

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-5 lg:gap-6">
      <div className="flex flex-col gap-4 max-lg:gap-5">
        <Input
          label="NIK"
          name="nik"
          inputMode="numeric"
          autoComplete="off"
          placeholder="16 digit angka"
          value={kelompokkanNik(nik)}
          maxLength={19}
          onChange={(e) => {
            setNik(e.target.value.replace(/\D/g, "").slice(0, 16));
            ubah("nik")();
          }}
          onBlur={() => nik && setGalat((g) => ({ ...g, nik: periksaNik(nik) }))}
          bantuan="16 digit sesuai KTP-el"
          error={galat.nik}
          required
        />
        <Input
          label="Nama sesuai KTP-el"
          name="nama"
          autoComplete="name"
          onChange={ubah("nama")}
          error={galat.nama}
          required
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
          <Input
            label="Tanggal lahir"
            name="tanggal_lahir"
            type="date"
            max={hariIni}
            autoComplete="bday"
            onChange={ubah("tanggal_lahir")}
            error={galat.tanggal_lahir}
            className="flex-1"
            required
          />
          <Select
            label="Jenis kelamin"
            name="jenis_kelamin"
            placeholder="Pilih"
            options={[
              { value: "L", label: "Laki-laki" },
              { value: "P", label: "Perempuan" },
            ]}
            onChange={ubah("jenis_kelamin")}
            error={galat.jenis_kelamin}
            className="flex-1"
            required
          />
        </div>
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          onChange={ubah("email")}
          bantuan={
            <>
              <span className="sm:hidden">Kode verifikasi dikirim ke email ini.</span>
              <span className="max-sm:hidden">Kode verifikasi akan dikirim ke email ini.</span>
            </>
          }
          error={galat.email}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Checkbox
          name="persetujuan"
          onChange={ubah("persetujuan")}
          aria-invalid={!!galat.persetujuan || undefined}
          aria-describedby={galat.persetujuan ? "persetujuan-galat" : undefined}
          label={
            <>
              Saya menyetujui{" "}
              <Link href="/info/syarat" target="_blank" className="underline underline-offset-2">
                Syarat Layanan
              </Link>{" "}
              dan{" "}
              <Link href="/info/privasi" target="_blank" className="underline underline-offset-2">
                Kebijakan Privasi
              </Link>
              <span className="max-sm:hidden"> Kawal</span>
            </>
          }
        />
        {galat.persetujuan && (
          <p id="persetujuan-galat" className="text-body-s text-brand">
            {galat.persetujuan}
          </p>
        )}
      </div>

      {peringatan && <Peringatan>{peringatan}</Peringatan>}

      <Button type="submit" size="l" block loading={mengirim} iconRight={<ArrowRight aria-hidden />}>
        Lanjut
      </Button>

      <p className="flex justify-center gap-1.5 text-body-s text-fg-secondary">
        Sudah punya akun?
        <Link href={hrefMasuk} className="self-center text-label-s text-brand hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
