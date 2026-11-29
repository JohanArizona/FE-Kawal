"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type SlideBanner = {
  label: string;
  judul: string;
  keterangan: string;
  href: string;
  gambar: string;
};

/**
 * Banner tiga slide di atas linimasa (komponen Banner di Figma). Berganti otomatis tiap 4 detik,
 * bisa digeser manual (sentuh), tombol panah, dan titik. Berhenti saat diarahkan kursor/fokus
 * dan tidak berganti otomatis bila pengguna memilih gerak dikurangi.
 */
export function BannerBeranda({ slide }: { slide: SlideBanner[] }) {
  const [aktif, setAktif] = useState(0);
  const [jeda, setJeda] = useState(false);
  const sentuh = useRef<number | null>(null);
  const n = slide.length;

  const ke = useCallback((i: number) => setAktif(((i % n) + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || jeda) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAktif((a) => (a + 1) % n), 4000);
    return () => clearInterval(t);
  }, [n, jeda]);

  if (n === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan petisi"
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      onFocus={() => setJeda(true)}
      onBlur={() => setJeda(false)}
      onTouchStart={(e) => {
        sentuh.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (sentuh.current === null) return;
        const dx = e.changedTouches[0].clientX - sentuh.current;
        if (Math.abs(dx) > 40) ke(aktif + (dx < 0 ? 1 : -1));
        sentuh.current = null;
      }}
      className="relative isolate h-[200px] overflow-hidden rounded-lg bg-brand text-white sm:h-[260px] lg:h-[340px]"
    >
      {slide.map((s, i) => (
        <div
          key={s.href + i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} dari ${n}`}
          aria-hidden={i !== aktif}
          inert={i !== aktif}
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            i === aktif ? "opacity-100" : "opacity-0",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.gambar} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-brand via-brand/90 to-brand/30" />
          <div className="flex h-full max-w-[560px] flex-col justify-center gap-3 px-5 pb-6 sm:px-8 lg:gap-4 lg:px-14">
            <span className="inline-flex h-[26px] w-fit items-center rounded-full bg-white/15 px-3 text-label-s">
              {s.label}
            </span>
            <h2 className="line-clamp-3 text-h3 sm:text-h2">{s.judul}</h2>
            <p className="hidden text-body-m text-brand-muted sm:block">{s.keterangan}</p>
            <Link
              href={s.href}
              className="mt-1 hidden h-10 w-fit items-center rounded-full bg-white px-[18px] text-label-s text-brand transition-colors hover:bg-brand-subtle sm:inline-flex"
            >
              Lihat petisi
            </Link>
          </div>
          {/* Seluruh slide bisa diketuk di seluler */}
          <Link href={s.href} className="absolute inset-0 sm:hidden" aria-label={`Lihat petisi ${s.judul}`} />
        </div>
      ))}

      {n > 1 && (
        <>
          <div className="absolute bottom-5 left-5 flex gap-1.5 sm:left-8 lg:left-14">
            {slide.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Tampilkan slide ${i + 1}`}
                aria-current={i === aktif}
                onClick={() => ke(i)}
                className={cn(
                  "h-1 rounded-full transition-all",
                  i === aktif ? "w-6 bg-white" : "w-3 bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
          <div className="absolute right-5 bottom-5 hidden gap-2 sm:flex lg:right-8">
            <button
              type="button"
              aria-label="Slide sebelumnya"
              onClick={() => ke(aktif - 1)}
              className="inline-flex size-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="size-5 stroke-[1.75]" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              onClick={() => ke(aktif + 1)}
              className="inline-flex size-10 items-center justify-center rounded-full bg-white text-fg hover:bg-brand-subtle"
            >
              <ChevronRight className="size-5 stroke-[1.75]" aria-hidden />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
