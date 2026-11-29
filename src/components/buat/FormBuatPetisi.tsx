"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { browser } from "react-dom";
import { ArrowRight, Check, Info } from "lucide-react";
import { Button, Input, Select, Textarea, useToast } from "@/components/ui";
import { Upload } from "@/components/ui/Upload";
import { Peringatan } from "@/components/akun/Peringatan";
import { formatJam, useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { formatAngka } from "@/lib/format";
import { STATUS_PETISI } from "@/lib/status";
import { teksAlasan } from "./alasan";

type S = components["schemas"];
type Opsi = { value: string; label: string };
type Isian = "judul" | "isi" | "kategori" | "instansi" | "gambar";
type Draf = { judul: string; isi: string; kategori: string; instansi: string; disimpan?: string };

const KUNCI_DRAF = "kawal.draf-petisi";
const JENIS_GAMBAR = ["image/jpeg", "image/png"];
const KOSONG: Draf = { judul: "", isi: "", kategori: "", instansi: "" };

/** localStorage bisa dimatikan (mode privat, kuota penuh). Semua akses dibungkus try/catch. */
function bacaDraf(): Draf {
  try {
    const s = localStorage.getItem(KUNCI_DRAF);
    return s ? { ...KOSONG, ...(JSON.parse(s) as Draf) } : KOSONG;
  } catch {
    return KOSONG;
  }
}
function tulisDraf(d: Draf) {
  try {
    const disimpan = new Date().toISOString();
    localStorage.setItem(KUNCI_DRAF, JSON.stringify({ ...d, disimpan }));
    return disimpan;
  } catch {
    return undefined;
  }
}
function hapusDraf() {
  try {
    localStorage.removeItem(KUNCI_DRAF);
  } catch {}
}

const rapikan = (s: string) => s.replace(/\s+/g, " ").trim();

function ringkasMirip(p: S["PetisiMiripDto"]) {
  if (p.status === "ditolak") {
    const alasan = p.alasan_tolak?.[0];
    return alasan ? `Ditolak · ${teksAlasan(alasan)}` : "Ditolak";
  }
  const status = (STATUS_PETISI as Record<string, string>)[p.status] ?? p.status;
  return `${formatAngka(p.jumlah_dukungan)} dukungan · ${status}`;
}

/**
 * SCR-W08 · Form Buat Petisi. Draf teks disimpan otomatis di localStorage (gambar tidak).
 * Panel petisi mirip muncul setelah judul 10 karakter (debounce 400 ms).
 */
export function FormBuatPetisi({ kategori, instansi }: { kategori: Opsi[]; instansi: Opsi[] }) {
  use(browser("Draf petisi dibaca dari localStorage."));
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [awal] = useState(bacaDraf);
  const [draf, setDraf] = useState<Draf>(awal);
  const [disimpan, setDisimpan] = useState(awal.disimpan);
  const [gambar, setGambar] = useState<File[]>([]);
  const [galat, setGalat] = useState<Partial<Record<Isian, string>>>({});
  const [peringatan, setPeringatan] = useState<ReactNode>(null);
  const [mirip, setMirip] = useState<S["PetisiMiripDto"][]>([]);
  const [mengirim, setMengirim] = useState(false);
  const terkirim = useRef(false);

  const judulRapi = rapikan(draf.judul);

  // Simpan draf otomatis 800 ms setelah berhenti mengetik.
  useEffect(() => {
    if (terkirim.current) return;
    const t = setTimeout(() => {
      if (draf.judul || draf.isi || draf.kategori || draf.instansi) setDisimpan(tulisDraf(draf));
    }, 800);
    return () => clearTimeout(t);
  }, [draf]);

  // Petisi mirip: tampil bila judul 10 sampai 80 karakter.
  useEffect(() => {
    if (judulRapi.length < 10 || judulRapi.length > 80) return;
    const kendali = new AbortController();
    const t = setTimeout(async () => {
      const res = await api
        .GET("/api/v1/petitions/similar", { params: { query: { title: judulRapi } }, signal: kendali.signal })
        .catch(() => null);
      if (!kendali.signal.aborted) setMirip(res?.data?.data ?? []);
    }, 400);
    return () => {
      clearTimeout(t);
      kendali.abort();
    };
  }, [judulRapi]);

  const ubah = (isian: keyof Draf) => (nilai: string) => {
    setDraf((d) => ({ ...d, [isian]: nilai }));
    if (galat[isian as Isian]) setGalat((g) => ({ ...g, [isian]: undefined }));
  };

  function periksa(): Partial<Record<Isian, string>> {
    const isi = draf.isi.trim();
    return {
      judul:
        judulRapi.length < 10
          ? "Judul minimal 10 karakter."
          : judulRapi.length > 80
            ? "Judul maksimal 80 karakter."
            : undefined,
      isi:
        isi.length < 100
          ? `Isi minimal 100 karakter (sekarang ${formatAngka(isi.length)}).`
          : isi.length > 3000
            ? "Isi maksimal 3.000 karakter."
            : undefined,
      kategori: draf.kategori ? undefined : "Pilih kategori.",
      instansi: draf.instansi ? undefined : "Pilih instansi tujuan.",
    };
  }

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const g = periksa();
    setGalat(g);
    setPeringatan(null);
    const pertama = (["judul", "isi", "kategori", "instansi"] as const).find((k) => g[k]);
    if (pertama) {
      (e.currentTarget.elements.namedItem(pertama) as HTMLElement | null)?.focus();
      return;
    }

    const fd = new FormData();
    fd.append("judul", judulRapi);
    fd.append("isi", draf.isi.trim());
    fd.append("kategori", draf.kategori);
    fd.append("instansi", draf.instansi);
    gambar.forEach((f) => fd.append("gambar", f, f.name));

    setMengirim(true);
    try {
      const hasil = unwrap(
        await api.POST("/api/v1/petitions", {
          body: {
            judul: judulRapi,
            isi: draf.isi.trim(),
            kategori: draf.kategori,
            instansi: draf.instansi,
            gambar: [],
          },
          bodySerializer: () => fd,
        }),
      );
      terkirim.current = true;
      hapusDraf();
      toast("Petisi tersimpan sebagai draf. Kumpulkan 5 pendukung awal.");
      router.push(`/saya/petisi/${hasil.id}/pendukung-awal`);
    } catch (err) {
      setMengirim(false);
      if (!(err instanceof ApiError)) return galatUmum(err);
      switch (err.kode) {
        case "VALIDASI_GAGAL":
          return setGalat(err.galatIsian());
        case "BERKAS_TERLALU_BESAR":
        case "BERKAS_TIDAK_DIDUKUNG":
          return setGalat({ gambar: err.message });
        case "BATAS_PETISI":
          return setPeringatan(
            <>
              Anda sudah memiliki 3 petisi berstatus Draf atau Menunggu Pemeriksaan. Selesaikan atau batalkan
              salah satunya sebelum membuat petisi baru.{" "}
              <Link href="/saya/petisi" className="font-semibold underline underline-offset-2">
                Lihat petisi saya
              </Link>
            </>,
          );
        case "BATAS_LAJU":
          return setPeringatan(err.message);
        default:
          return galatUmum(err);
      }
    }
  }

  function simpanSekarang() {
    const w = tulisDraf(draf);
    setDisimpan(w);
    toast(
      w ? "Draf tersimpan di peramban" : "Draf tidak dapat disimpan di peramban ini.",
      w ? "success" : "error",
    );
  }

  const tampilMirip = judulRapi.length >= 10 && mirip.length > 0;

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-7 max-sm:gap-5">
      <Input
        label="Judul petisi"
        name="judul"
        value={draf.judul}
        maxLength={80}
        onChange={(e) => ubah("judul")(e.target.value)}
        placeholder="Contoh: Hapus syarat batas usia pada lowongan kerja"
        bantuan={
          <>
            {draf.judul.length} / 80 karakter
            <span className="max-sm:hidden">. Tulis tuntutan, bukan keluhan.</span>
          </>
        }
        error={galat.judul}
        required
      />

      {tampilMirip && (
        <section
          aria-live="polite"
          className="flex flex-col gap-3 rounded-md bg-warning-subtle p-5 max-sm:p-4"
        >
          <p className="flex items-center gap-2 text-label-s text-warning-strong">
            <Info className="size-[18px] shrink-0 stroke-[1.75]" aria-hidden />
            <span className="sm:hidden">Ada {mirip.length} petisi mirip</span>
            <span className="max-sm:hidden">
              Ada {mirip.length} petisi yang mirip. Dukung yang sudah ada bila tuntutannya sama.
            </span>
          </p>
          <ul className="flex flex-col gap-3 max-sm:gap-2">
            {mirip.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/petisi/${p.nomor}`}
                  target="_blank"
                  className="flex items-center gap-3 rounded-md bg-white px-3.5 py-3 hover:bg-subtle"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-label-m text-fg max-sm:text-body-s max-sm:font-medium">
                      {p.judul}
                    </span>
                    <span className="text-body-s text-fg-secondary">{ringkasMirip(p)}</span>
                  </span>
                  <span className="text-label-s text-brand max-sm:hidden">
                    Lihat<span className="sr-only"> petisi {p.judul} (tab baru)</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Textarea
        label="Isi petisi"
        name="isi"
        value={draf.isi}
        maxLength={3000}
        rows={6}
        onChange={(e) => ubah("isi")(e.target.value)}
        placeholder="Jelaskan masalahnya, siapa yang terdampak, dan tindakan yang Anda minta."
        bantuan={
          <>
            Minimal 100 karakter.
            <span className="max-sm:hidden">
              {" "}
              Jelaskan masalah, siapa yang terdampak, dan tindakan yang diminta.
            </span>
          </>
        }
        error={galat.isi}
        required
      />

      <div className="flex gap-4 max-sm:flex-col max-sm:gap-5">
        <Select
          label="Kategori"
          name="kategori"
          placeholder="Pilih kategori"
          options={kategori}
          value={draf.kategori}
          onChange={(e) => ubah("kategori")(e.target.value)}
          error={galat.kategori}
          className="flex-1"
          required
        />
        <Select
          label="Instansi tujuan"
          name="instansi"
          placeholder="Pilih instansi"
          options={instansi}
          value={draf.instansi}
          onChange={(e) => ubah("instansi")(e.target.value)}
          error={galat.instansi}
          className="flex-1"
          required
        />
      </div>

      <Upload
        label="Gambar pendukung (opsional, maksimal 3)"
        accept={JENIS_GAMBAR}
        maks={3}
        ukuranMaksMb={2}
        berkas={gambar}
        onChange={(b) => {
          setGambar(b);
          setGalat((g) => ({ ...g, gambar: undefined }));
        }}
        onTolak={(pesan) => setGalat((g) => ({ ...g, gambar: pesan }))}
        galat={galat.gambar}
      />

      <p className="flex items-start gap-2.5 rounded-md bg-white p-4 text-body-s text-fg-secondary sm:hidden">
        <Info className="mt-0.5 size-4 shrink-0 stroke-[1.75]" aria-hidden />
        <span>
          Petisi diperiksa Admin setelah mendapat 5 pendukung awal. Baca{" "}
          <Link href="/info/aturan" className="text-fg underline underline-offset-2">
            aturan pemuatan
          </Link>{" "}
          sebelum mengirim.
        </span>
      </p>

      {peringatan && <Peringatan>{peringatan}</Peringatan>}

      <div className="flex items-center gap-3 pt-2 max-sm:flex-col max-sm:items-stretch max-sm:pt-0">
        <Button
          type="submit"
          size="l"
          loading={mengirim}
          iconRight={<ArrowRight aria-hidden />}
          className="max-sm:w-full"
        >
          Kirim petisi
        </Button>
        <Button type="button" size="l" variant="ghost" onClick={simpanSekarang} className="max-sm:hidden">
          Simpan draf
        </Button>
        {disimpan && (
          <p
            className="flex items-center gap-1.5 text-body-s text-fg-tertiary max-sm:justify-center"
            aria-live="polite"
          >
            <Check className="size-3.5 stroke-[1.75]" aria-hidden />
            Draf tersimpan di peramban<span className="max-sm:hidden"> pukul {formatJam(disimpan)}</span>
          </p>
        )}
      </div>
    </form>
  );
}
