"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Send, Sparkles, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { Button, IconButton, useToast } from "@/components/ui";
import { Peringatan } from "@/components/akun/Peringatan";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";

type Jawaban = components["schemas"]["JawabanAsistenDto"];
type Penilaian = "membantu" | "tidak_membantu";
type Giliran = { pertanyaan: string; jawaban?: Jawaban; dinilai?: Penilaian };

const MAKS = 500;
const KUNCI_SESI = "kawal.sesi-asisten";

const RUJUKAN: Record<string, string> = {
  "[JUDUL]": "Judul",
  "[ISI]": "Isi petisi",
  "[STATUS]": "Status",
  "[PREDIKSI]": "Data dukungan",
  "[TANGGAPAN]": "Tanggapan",
  "[LINIMASA]": "Linimasa",
  "[SEBARAN]": "Sebaran dukungan",
  "[PANDUAN]": "Panduan Kawal",
};

/** sesi_anonim acak 32 karakter, disimpan di localStorage. Bila localStorage mati, hanya bertahan di memori. */
let sesiMemori: string | null = null;
function sesiAnonim() {
  try {
    const ada = localStorage.getItem(KUNCI_SESI);
    if (ada && /^[\x21-\x7e]{16,64}$/.test(ada)) return ada;
    const baru = crypto.randomUUID().replace(/-/g, "");
    localStorage.setItem(KUNCI_SESI, baru);
    return baru;
  } catch {
    sesiMemori ??= crypto.randomUUID().replace(/-/g, "");
    return sesiMemori;
  }
}

/**
 * Tombol dan panel Asisten Petisi (SCR-G04 / OVL-03), kontrak antar pemilik:
 *   <TombolAsisten petisi={{ id, nomor, judul, contoh_pertanyaan }} varian="tombol" | "aksi" />
 * varian "tombol": tombol mengambang kanan bawah (Detail Petisi). varian "aksi": tombol kecil sebaris (linimasa W00).
 * Panel: lembar samping kanan di web, layar penuh di seluler. Riwayat tanya jawab hanya untuk sesi ini.
 * Catatan kontrak: DetailPetisiDto belum memuat `id`; selama itu nomor dipakai sebagai cadangan.
 */
export function TombolAsisten({
  petisi,
  varian = "tombol",
}: {
  petisi: { id?: string; nomor: string; judul: string; contoh_pertanyaan: string[] };
  varian?: "tombol" | "aksi";
}) {
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const dialog = useRef<HTMLDialogElement>(null);
  const akhir = useRef<HTMLDivElement>(null);
  const [buka, setBuka] = useState(false);
  const [riwayat, setRiwayat] = useState<Giliran[]>([]);
  const [isi, setIsi] = useState("");
  const [menunggu, setMenunggu] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);

  useEffect(() => {
    akhir.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [riwayat, menunggu]);

  async function tanya(pertanyaan: string) {
    const q = pertanyaan.trim();
    if (!q || q.length > MAKS || menunggu) return;
    setPesan(null);
    setMenunggu(true);
    setIsi("");
    setRiwayat((r) => [...r, { pertanyaan: q }]);
    try {
      const jawaban = unwrap(
        await api.POST("/api/v1/petitions/{id}/assistant", {
          params: { path: { id: petisi.id ?? petisi.nomor } },
          body: { pertanyaan: q, sesi_anonim: sesiAnonim() },
        }),
      );
      setRiwayat((r) => r.map((g, i) => (i === r.length - 1 ? { ...g, jawaban } : g)));
    } catch (e) {
      setRiwayat((r) => r.slice(0, -1));
      setIsi(q);
      if (e instanceof ApiError && e.kode === "BATAS_ASISTEN")
        setPesan("Anda telah mencapai batas 20 pertanyaan per jam.");
      else if (e instanceof ApiError && (e.kode === "ASISTEN_TIDAK_TERSEDIA" || e.status === 503))
        setPesan("Asisten Petisi sedang tidak tersedia. Silakan coba beberapa saat lagi.");
      else if (e instanceof ApiError && e.kode === "VALIDASI_GAGAL")
        setPesan("Pertanyaan harus 1 sampai 500 karakter.");
      else galatUmum(e);
    } finally {
      setMenunggu(false);
    }
  }

  async function nilai(n: number, penilaian: Penilaian) {
    const g = riwayat[n];
    if (!g.jawaban || g.dinilai) return;
    setRiwayat((r) => r.map((x, i) => (i === n ? { ...x, dinilai: penilaian } : x)));
    try {
      unwrap(
        await api.POST("/api/v1/assistant/{conversation_id}/rating", {
          params: { path: { conversation_id: g.jawaban.id } },
          body: { penilaian, sesi_anonim: sesiAnonim() },
        }),
      );
      toast("Terima kasih atas penilaianmu");
    } catch (e) {
      if (e instanceof ApiError && e.kode === "PENILAIAN_SUDAH_ADA")
        toast("Jawaban ini sudah Anda nilai.", "info");
      else {
        setRiwayat((r) => r.map((x, i) => (i === n ? { ...x, dinilai: undefined } : x)));
        galatUmum(e);
      }
    }
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    tanya(isi);
  }

  return (
    <>
      {varian === "tombol" ? (
        <button
          type="button"
          onClick={() => setBuka(true)}
          className="fixed right-6 bottom-6 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-inverse px-5 text-label-m text-white shadow-float transition-colors hover:bg-navy-700 max-sm:right-4 max-sm:bottom-4"
        >
          <Sparkles className="size-[18px] stroke-[1.75]" aria-hidden />
          Tanya Asisten Petisi
        </button>
      ) : (
        <Button variant="ghost" onClick={() => setBuka(true)} iconLeft={<Sparkles aria-hidden />}>
          Tanya Asisten
        </Button>
      )}

      <dialog
        ref={dialog}
        onClose={() => setBuka(false)}
        onClick={(e) => e.target === dialog.current && setBuka(false)}
        aria-labelledby="judul-asisten"
        className="m-0 ml-auto h-dvh max-h-none w-[440px] max-w-full bg-white p-0 text-fg shadow-float backdrop:bg-navy-900/55 max-sm:w-full"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center gap-3 border-b border-line px-5 py-4">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-inverse text-white">
              <Sparkles className="size-[18px] stroke-[1.75]" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <h2 id="judul-asisten" className="text-label-m text-fg">
                Asisten Petisi
              </h2>
              <p className="text-body-s text-fg-secondary">Dijawab AI dari data Kawal</p>
            </div>
            <IconButton label="Tutup Asisten Petisi" onClick={() => setBuka(false)}>
              <X />
            </IconButton>
          </header>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5" aria-live="polite">
            <p className="text-body-s text-fg-secondary max-sm:hidden">
              Tanyakan isi, status, atau tenggat petisi ini. Asisten tidak memberi pendapat dan tidak mengajak
              mendukung atau menolak.
            </p>
            <ul className="flex flex-col gap-2 max-sm:flex-row max-sm:flex-wrap">
              {petisi.contoh_pertanyaan.slice(0, 3).map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => tanya(c)}
                    disabled={menunggu}
                    className="flex w-full items-center justify-between gap-3 rounded-md border border-line px-3.5 py-2.5 text-left text-body-s text-fg transition-colors hover:bg-subtle disabled:opacity-50 max-sm:rounded-full max-sm:px-3.5 max-sm:py-2"
                  >
                    {c}
                    <ArrowRight
                      className="size-4 shrink-0 stroke-[1.75] text-fg-tertiary max-sm:hidden"
                      aria-hidden
                    />
                  </button>
                </li>
              ))}
            </ul>

            {riwayat.map((g, n) => (
              <div key={n} className="flex flex-col gap-3">
                <p className="max-w-[85%] self-end rounded-lg bg-inverse px-4 py-2.5 text-body-s text-white">
                  {g.pertanyaan}
                </p>
                {g.jawaban ? (
                  <div className="flex flex-col gap-3 rounded-lg bg-subtle p-4">
                    <p className="text-body-m whitespace-pre-line text-fg">{g.jawaban.jawaban}</p>
                    {g.jawaban.rujukan.length > 0 && (
                      <p className="text-body-s text-fg-tertiary">
                        Rujukan: {g.jawaban.rujukan.map((r) => RUJUKAN[r] ?? r).join(" · ")}
                      </p>
                    )}
                    {g.jawaban.label_ai && g.jawaban.label_teks && (
                      <span className="self-start rounded-full border border-line bg-white px-2.5 py-1 text-label-s text-fg-secondary">
                        {g.jawaban.label_teks}
                      </span>
                    )}
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Nilai jawaban ini">
                      {(
                        [
                          ["membantu", "Membantu", ThumbsUp],
                          ["tidak_membantu", "Tidak membantu", ThumbsDown],
                        ] as const
                      ).map(([v, l, Ikon]) => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={g.dinilai === v}
                          disabled={!!g.dinilai}
                          onClick={() => nilai(n, v)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-label-s transition-colors",
                            g.dinilai === v
                              ? "border-inverse bg-inverse text-white"
                              : "border-line bg-white text-fg hover:bg-subtle disabled:opacity-50",
                          )}
                        >
                          <Ikon className="size-3.5 stroke-[1.75]" aria-hidden />
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    aria-busy="true"
                    aria-label="Asisten sedang menjawab"
                    className="flex flex-col gap-2 rounded-lg bg-subtle p-4"
                  >
                    <span className="h-3.5 w-11/12 animate-pulse rounded-sm bg-muted" />
                    <span className="h-3.5 w-4/5 animate-pulse rounded-sm bg-muted" />
                    <span className="h-3.5 w-3/5 animate-pulse rounded-sm bg-muted" />
                  </div>
                )}
              </div>
            ))}
            {pesan && <Peringatan>{pesan}</Peringatan>}
            <div ref={akhir} />
          </div>

          <form onSubmit={kirim} className="flex flex-col gap-2 border-t border-line px-5 py-4">
            <div className="flex items-end gap-2 rounded-lg border border-line-strong px-3.5 py-2.5 focus-within:border-line-focus max-sm:rounded-full max-sm:py-1.5">
              <label htmlFor="tanya-asisten" className="sr-only">
                Pertanyaan untuk Asisten Petisi
              </label>
              <textarea
                id="tanya-asisten"
                value={isi}
                maxLength={MAKS}
                rows={2}
                placeholder="Tulis pertanyaan tentang petisi ini..."
                onChange={(e) => setIsi(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    tanya(isi);
                  }
                }}
                className="max-h-32 min-h-10 flex-1 resize-none bg-transparent py-1.5 text-body-s text-fg outline-none placeholder:text-fg-tertiary max-sm:min-h-0"
              />
              <IconButton
                label="Kirim pertanyaan"
                type="submit"
                disabled={!isi.trim() || menunggu}
                className="size-9 shrink-0 bg-brand text-white hover:bg-brand-hover disabled:opacity-50"
              >
                <Send />
              </IconButton>
            </div>
            <p className="flex justify-between text-body-s text-fg-tertiary">
              <span>
                {isi.length} / {MAKS}
              </span>
              <span>Batas 20 pertanyaan per jam</span>
            </p>
          </form>
        </div>
      </dialog>
    </>
  );
}
