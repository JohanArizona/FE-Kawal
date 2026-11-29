"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, FileText, Loader2, RotateCw, X } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { api } from "@/lib/api/client";
import { ApiError, pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Button, RadioCard, Textarea, Upload, useToast } from "@/components/ui";
import { MAKS_LAMPIRAN, MIN_PENJELASAN } from "./batas";

type Tanggapan = components["schemas"]["TanggapanDto"];
type Lampiran = components["schemas"]["LampiranTanggapanDto"];

const SIKAP = [
  {
    value: "ditindaklanjuti",
    judul: "Ditindaklanjuti",
    keterangan: "Instansi akan menjalankan tuntutan petisi.",
  },
  {
    value: "dipertimbangkan",
    judul: "Dipertimbangkan",
    keterangan: "Tuntutan dikaji dengan tenggat yang jelas.",
  },
  { value: "ditolak", judul: "Ditolak", keterangan: "Tidak dijalankan, disertai alasan terbuka." },
];

const SIMPAN_OTOMATIS_MS = 30_000;

type StatusSimpan =
  | { jenis: "tersimpan"; waktu: string }
  | { jenis: "menyimpan" }
  | { jenis: "berubah" }
  | { jenis: "gagal" }
  | { jenis: "kosong" };

/** "14.32" dalam WIB. */
const jamWib = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  );

/** Ukuran berkas: 1240000 -> "1,2 MB". */
function ukuran(b: number) {
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

/**
 * SCR-P06 Form Tanggapan. Simpan otomatis tiap 30 detik lewat PUT .../response dengan If-Match (ETag).
 * 412 VERSI_BERUBAH meminta muat ulang. Lampiran PDF diunggah langsung (maks 3, 10 MB).
 */
export function FormTanggapan({
  id,
  draf,
  etagAwal,
  kepala,
}: {
  id: string;
  draf: Tanggapan | null;
  etagAwal: string | null;
  /** Judul dan subjudul halaman; status simpan tampil sebaris di kanannya. */
  kepala: ReactNode;
}) {
  const router = useRouter();
  const toast = useToast();
  const [sikap, setSikap] = useState(draf?.sikap ?? "");
  const [penjelasan, setPenjelasan] = useState(draf?.penjelasan ?? "");
  const [lampiran, setLampiran] = useState<Lampiran[]>(draf?.lampiran ?? []);
  const [status, setStatus] = useState<StatusSimpan>(
    draf ? { jenis: "tersimpan", waktu: draf.diubah_pada } : { jenis: "kosong" },
  );
  const [galat, setGalat] = useState<{ sikap?: string; penjelasan?: string; lampiran?: string }>({});
  const [blokir, setBlokir] = useState<null | "versi" | "terbit">(null);
  const [unggah, setUnggah] = useState(0);
  const [pindah, setPindah] = useState(false);

  // Nilai terbaru untuk dipakai di interval dan simpan beruntun.
  const etag = useRef<string | null>(etagAwal);
  const nilai = useRef({ sikap, penjelasan });
  const kotor = useRef(false);
  const sedang = useRef<Promise<boolean> | null>(null);

  const ubah = (v: Partial<{ sikap: string; penjelasan: string }>) => {
    nilai.current = { ...nilai.current, ...v };
    kotor.current = true;
    setStatus({ jenis: "berubah" });
  };

  const simpan = useCallback(async (): Promise<boolean> => {
    if (sedang.current) return sedang.current;
    const jalan = (async () => {
      setStatus({ jenis: "menyimpan" });
      const kirim = { ...nilai.current };
      try {
        const res = await api.PUT("/api/v1/agency/petitions/{id}/response", {
          params: { path: { id }, header: etag.current ? { "If-Match": etag.current } : {} } as never,
          body: { sikap: kirim.sikap || null, penjelasan: kirim.penjelasan || null },
        });
        const data = unwrap(res);
        etag.current = res.response.headers.get("ETag") ?? `"v${data.versi_draf}"`;
        if (nilai.current.sikap === kirim.sikap && nilai.current.penjelasan === kirim.penjelasan)
          kotor.current = false;
        setStatus({ jenis: "tersimpan", waktu: data.diubah_pada });
        return true;
      } catch (e) {
        setStatus({ jenis: "gagal" });
        if (e instanceof ApiError && e.kode === "VERSI_BERUBAH") setBlokir("versi");
        else if (
          e instanceof ApiError &&
          (e.kode === "TANGGAPAN_SUDAH_TERBIT" || e.kode === "TRANSISI_TIDAK_SAH")
        )
          setBlokir("terbit");
        else if (e instanceof ApiError && e.kode === "VALIDASI_GAGAL") setGalat(e.galatIsian());
        else toast(pesanGalatUmum(e), "error");
        return false;
      } finally {
        sedang.current = null;
      }
    })();
    sedang.current = jalan;
    return jalan;
  }, [id, toast]);

  // Simpan otomatis tiap 30 detik bila ada perubahan.
  useEffect(() => {
    if (blokir) return;
    const t = setInterval(() => kotor.current && simpan(), SIMPAN_OTOMATIS_MS);
    return () => clearInterval(t);
  }, [simpan, blokir]);

  // Peringatkan sebelum menutup tab bila ada perubahan belum tersimpan.
  useEffect(() => {
    const cegah = (e: BeforeUnloadEvent) => {
      if (kotor.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", cegah);
    return () => window.removeEventListener("beforeunload", cegah);
  }, []);

  async function tambahLampiran(berkas: File[]) {
    setGalat((g) => ({ ...g, lampiran: undefined }));
    // Pastikan draf sudah ada dan ETag diketahui sebelum lampiran pertama, supaya simpan berikutnya tidak kena 412.
    if (!etag.current && !(await simpan())) return;
    for (const f of berkas) {
      setUnggah((n) => n + 1);
      try {
        const form = new FormData();
        form.append("berkas", f);
        const l = unwrap(
          await api.POST("/api/v1/agency/petitions/{id}/response/attachments", {
            params: { path: { id } },
            body: form as never,
          }),
        );
        setLampiran((d) => [...d, l]);
      } catch (e) {
        const pesan =
          e instanceof ApiError && e.kode === "BERKAS_TERLALU_BESAR"
            ? "Ukuran berkas maksimal 10 MB."
            : e instanceof ApiError && e.kode === "BERKAS_TIDAK_DIDUKUNG"
              ? "Lampiran harus berupa berkas PDF."
              : e instanceof ApiError && e.kode === "VALIDASI_GAGAL"
                ? e.message
                : null;
        if (pesan) setGalat((g) => ({ ...g, lampiran: `${f.name}: ${pesan}` }));
        else if (e instanceof ApiError && e.kode === "TANGGAPAN_SUDAH_TERBIT") setBlokir("terbit");
        else toast(pesanGalatUmum(e), "error");
      } finally {
        setUnggah((n) => n - 1);
      }
    }
  }

  async function hapusLampiran(l: Lampiran) {
    try {
      unwrap(
        await api.DELETE("/api/v1/agency/petitions/{id}/response/attachments/{attachment_id}", {
          params: { path: { id, attachment_id: l.id } },
        }),
      );
      setLampiran((d) => d.filter((x) => x.id !== l.id));
    } catch (e) {
      toast(pesanGalatUmum(e), "error");
    }
  }

  async function pratinjau() {
    const g: typeof galat = {};
    if (!nilai.current.sikap) g.sikap = "Pilih sikap instansi.";
    if (nilai.current.penjelasan.trim().length < MIN_PENJELASAN)
      g.penjelasan = `Penjelasan minimal ${MIN_PENJELASAN} karakter.`;
    setGalat(g);
    if (g.sikap || g.penjelasan) return;
    setPindah(true);
    const ok = kotor.current || status.jenis !== "tersimpan" ? await simpan() : true;
    if (ok) router.push(`/instansi/petisi/${id}/tanggapan/pratinjau`);
    else setPindah(false);
  }

  async function simpanManual() {
    if (await simpan()) toast("Draf tanggapan tersimpan.");
  }

  const panjang = penjelasan.trim().length;
  const terkunci = blokir !== null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        {kepala}
        <p
          className={cn(
            "flex shrink-0 items-center gap-1.5 text-body-s sm:pb-1 [&_svg]:size-4 [&_svg]:stroke-[1.75]",
            status.jenis === "gagal"
              ? "text-brand"
              : status.jenis === "tersimpan"
                ? "text-success"
                : "text-fg-secondary",
          )}
          aria-live="polite"
        >
          {status.jenis === "tersimpan" && (
            <>
              <Check aria-hidden /> Tersimpan otomatis {jamWib(status.waktu)}
            </>
          )}
          {status.jenis === "menyimpan" && (
            <>
              <Loader2 aria-hidden className="animate-spin" /> Menyimpan…
            </>
          )}
          {status.jenis === "berubah" && "Perubahan belum disimpan"}
          {status.jenis === "gagal" && (
            <>
              <AlertTriangle aria-hidden /> Gagal menyimpan
            </>
          )}
          {status.jenis === "kosong" && "Draf belum disimpan"}
        </p>
      </div>

      {blokir && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-md bg-brand-subtle p-4 text-body-s text-brand sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2.5 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0">
            <AlertTriangle aria-hidden />
            {blokir === "versi"
              ? "Draf sudah diubah di tempat lain. Muat ulang untuk melihat versi terbaru sebelum melanjutkan."
              : "Tanggapan untuk petisi ini sudah terbit atau petisi tidak lagi menunggu tanggapan."}
          </p>
          {blokir === "versi" ? (
            <Button variant="outline" iconLeft={<RotateCw />} onClick={() => window.location.reload()}>
              Muat ulang draf
            </Button>
          ) : (
            <Button variant="outline" href={`/instansi/petisi/${id}`}>
              Lihat detail petisi
            </Button>
          )}
        </div>
      )}

      <fieldset disabled={terkunci} className="flex flex-col gap-7 rounded-lg bg-white p-5 sm:p-8">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-label-s text-fg">Sikap instansi</legend>
          <div role="radiogroup" aria-label="Sikap instansi" className="grid gap-3 sm:grid-cols-3">
            {SIKAP.map((s) => (
              <RadioCard
                key={s.value}
                name="sikap"
                value={s.value}
                judul={s.judul}
                keterangan={s.keterangan}
                checked={sikap === s.value}
                onChange={() => {
                  setSikap(s.value);
                  ubah({ sikap: s.value });
                  setGalat((g) => ({ ...g, sikap: undefined }));
                }}
              />
            ))}
          </div>
          {galat.sikap && (
            <p className="flex items-center gap-1.5 text-body-s text-brand">
              <AlertTriangle className="size-3.5 stroke-[1.75]" aria-hidden /> {galat.sikap}
            </p>
          )}
        </fieldset>

        <Textarea
          label="Penjelasan"
          name="penjelasan"
          rows={9}
          value={penjelasan}
          onChange={(e) => {
            setPenjelasan(e.target.value);
            ubah({ penjelasan: e.target.value });
            if (e.target.value.trim().length >= MIN_PENJELASAN)
              setGalat((g) => ({ ...g, penjelasan: undefined }));
          }}
          error={galat.penjelasan}
          bantuan="Jelaskan langkah, jadwal, dan alasan secara terbuka. Minimal 300 karakter."
          penghitung={() => (
            <span className={panjang > 0 && panjang < MIN_PENJELASAN ? "text-warning-strong" : undefined}>
              {panjang.toLocaleString("id-ID")} karakter · minimal {MIN_PENJELASAN}
            </span>
          )}
        />

        <div className="flex flex-col gap-3">
          <p className="text-label-s text-fg">Lampiran PDF (opsional, maksimal 3)</p>
          {lampiran.length > 0 && (
            <ul className="flex flex-col gap-1">
              {lampiran.map((l) => (
                <li key={l.id} className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-subtle">
                  <FileText className="size-5 shrink-0 stroke-[1.75] text-fg" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <a
                      href={l.tautan}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-label-s text-fg hover:underline"
                    >
                      {l.nama}
                    </a>
                    <span className="text-body-s text-fg-tertiary">{ukuran(l.ukuran)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => hapusLampiran(l)}
                    aria-label={`Hapus ${l.nama}`}
                    className="inline-flex size-8 items-center justify-center rounded-full text-fg-secondary hover:bg-muted"
                  >
                    <X className="size-4 stroke-[1.75]" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {lampiran.length < MAKS_LAMPIRAN && (
            <Upload
              accept="application/pdf"
              maks={MAKS_LAMPIRAN - lampiran.length}
              ukuranMaksMb={10}
              berkas={[]}
              onChange={tambahLampiran}
              galat={galat.lampiran}
              judul={unggah > 0 ? "Mengunggah…" : "Tambah lampiran PDF"}
              keterangan="PDF, maksimal 10 MB per file"
              disabled={terkunci || unggah > 0}
            />
          )}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          size="l"
          iconRight={<ArrowRight />}
          onClick={pratinjau}
          loading={pindah}
          disabled={terkunci || unggah > 0}
        >
          Pratinjau
        </Button>
        <Button
          size="l"
          variant="ghost"
          onClick={simpanManual}
          disabled={terkunci || status.jenis === "menyimpan"}
        >
          Simpan draf
        </Button>
      </div>
    </div>
  );
}
