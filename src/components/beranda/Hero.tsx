import Link from "next/link";
import { Suspense } from "react";
import { SearchBox, Skeleton } from "@/components/ui";
import { ambilBeranda } from "./data";

/**
 * Hero Beranda Guest: latar merah dengan foto Istana Merdeka tipis, judul besar,
 * kotak cari, dan chip "Sedang ramai" dari topik_ramai (menuju /petisi?category=<kode>).
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/gambar/hero-istana.jpg"
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover opacity-20 mix-blend-luminosity"
      />
      {/*
        Hero memenuhi layar pertama bersama bilah atas dan pita "Baru dijawab" (frame G01 web dan seluler):
        tinggi = 100svh - bilah atas (64/80px + garis 1px) - pita (52/60px). svh dipakai supaya tetap pas saat bilah
        alamat peramban seluler muncul atau tersembunyi. Batas minimum menjaga isi tidak terpotong di
        layar pendek atau saat ponsel diputar.
      */}
      <div className="kontainer flex min-h-[max(440px,calc(100svh-117px))] flex-col items-center justify-center gap-8 py-16 text-center lg:min-h-[max(600px,calc(100svh-141px))] lg:gap-10 lg:py-20">
        <h1 className="max-w-[640px] text-m-display lg:text-display-xl">Apa yang ingin kamu kawal?</h1>
        <SearchBox
          size="hero"
          className="w-full max-w-[760px]"
          placeholder="Cari petisi, instansi, atau topik"
        />
        <Suspense
          fallback={
            <div className="flex gap-2" aria-hidden>
              {[0, 1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-[34px] w-28 rounded-full bg-white/15" />
              ))}
            </div>
          }
        >
          <TopikRamai />
        </Suspense>
      </div>
      <p className="absolute right-6 bottom-3 text-label-s text-white/60 lg:right-12">
        Foto: Istana Merdeka, Adisurahman (CC BY-SA 4.0)
      </p>
    </section>
  );
}

async function TopikRamai() {
  let topik;
  try {
    topik = (await ambilBeranda()).topik_ramai;
  } catch {
    return null; // Galat sudah ditampilkan di bagian Sedang dikawal.
  }
  if (topik.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="mr-2 hidden text-label-s text-white sm:inline">Sedang ramai</span>
      {topik.map((t) => (
        <Link
          key={t.kode}
          href={`/petisi?category=${encodeURIComponent(t.kode)}`}
          className="inline-flex h-[34px] items-center rounded-full border border-white/28 bg-white/10 px-3.5 text-label-s text-white transition-colors hover:bg-white/20"
        >
          {t.nama}
        </Link>
      ))}
    </div>
  );
}
