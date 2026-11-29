"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertTriangle, CalendarClock } from "lucide-react";
import { api } from "@/lib/api/client";
import { ApiError, pesanGalatUmum, unwrap } from "@/lib/api/errors";
import { formatTanggalPanjang } from "@/lib/format";
import { Button, Input, RadioCard, Textarea, useToast } from "@/components/ui";

type Keputusan = "dijadwalkan" | "tidak_dibahas";

/** Tanggal hari ini (YYYY-MM-DD) dalam WIB. */
function hariIniWib() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

/**
 * SCR-P08 Form Tahap DPR.
 * - Status ditanggapi + berlabel DPR: pilih Dijadwalkan (tanggal) atau Tidak dibahas (alasan 10–1.000), POST .../dpr.
 * - Status dijadwalkan_dpr: catat tautan hasil https:// setelah tanggal pembahasan lewat, POST .../dpr/result.
 */
export function FormDpr({
  id,
  mode,
  tanggalPembahasan,
  alatKelengkapan,
  catatanDpr,
}: {
  id: string;
  mode: "keputusan" | "hasil";
  tanggalPembahasan?: string | null;
  alatKelengkapan?: string | null;
  catatanDpr?: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [keputusan, setKeputusan] = useState<Keputusan>("dijadwalkan");
  const [tanggal, setTanggal] = useState("");
  const [alasan, setAlasan] = useState("");
  const [alat, setAlat] = useState("");
  const [catatan, setCatatan] = useState("");
  const [tautan, setTautan] = useState("");
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [transisi, setTransisi] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const bolehHasil = mode === "hasil" && !!tanggalPembahasan && tanggalPembahasan <= hariIniWib();

  function periksa() {
    const g: Record<string, string> = {};
    if (mode === "keputusan" && keputusan === "dijadwalkan" && !tanggal)
      g.tanggal = "Isi tanggal jadwal pembahasan.";
    if (mode === "keputusan" && keputusan === "tidak_dibahas") {
      const n = alasan.trim().length;
      if (n < 10 || n > 1000) g.alasan = "Alasan 10 sampai 1.000 karakter.";
    }
    if (mode === "keputusan") {
      const n = alat.trim().length;
      // Wajib bila dijadwalkan; bila tidak dibahas boleh kosong, tetapi kalau diisi tetap 2–120 karakter.
      if ((keputusan === "dijadwalkan" || n > 0) && (n < 2 || n > 120))
        g.alat_kelengkapan = "Isi alat kelengkapan DPR, 2 sampai 120 karakter.";
      if (catatan.trim().length > 1000) g.catatan = "Catatan maksimal 1.000 karakter.";
    }
    if (mode === "hasil" && !/^https:\/\/\S+\.\S+/.test(tautan.trim()))
      g.tautan = "Tautan harus diawali https://.";
    return g;
  }

  async function kirim(e: FormEvent) {
    e.preventDefault();
    const g = periksa();
    setGalat(g);
    if (Object.keys(g).length) return;
    setMemuat(true);
    try {
      if (mode === "keputusan") {
        unwrap(
          await api.POST("/api/v1/agency/petitions/{id}/dpr", {
            params: { path: { id } },
            body: {
              keputusan,
              tanggal: keputusan === "dijadwalkan" ? tanggal : null,
              alasan: keputusan === "tidak_dibahas" ? alasan.trim() : null,
              alat_kelengkapan: alat.trim() || null,
              catatan: catatan.trim() || null,
            },
          }),
        );
        toast("Tahap DPR tercatat.");
      } else {
        unwrap(
          await api.POST("/api/v1/agency/petitions/{id}/dpr/result", {
            params: { path: { id } },
            body: { tautan: tautan.trim() },
          }),
        );
        toast("Hasil pembahasan DPR tercatat.");
      }
      router.replace(`/instansi/petisi/${id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.kode === "TRANSISI_TIDAK_SAH") setTransisi(true);
      else if (err instanceof ApiError && err.kode === "VALIDASI_GAGAL") setGalat(err.galatIsian());
      else toast(pesanGalatUmum(err), "error");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-6">
      {transisi && (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-md bg-brand-subtle p-4 text-body-s text-brand [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          <AlertTriangle aria-hidden />
          Tahap DPR tidak bisa dicatat untuk petisi ini. Petisi harus sudah ditanggapi dan berlabel DPR, atau
          sudah dijadwalkan untuk mencatat hasil.
        </p>
      )}
      <div className="flex flex-col gap-6 rounded-lg bg-white p-5 sm:p-8">
        {mode === "keputusan" ? (
          <>
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-label-s text-fg">Keputusan DPR</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <RadioCard
                  name="keputusan"
                  value="dijadwalkan"
                  judul="Dijadwalkan dibahas"
                  keterangan="DPR menetapkan tanggal pembahasan."
                  checked={keputusan === "dijadwalkan"}
                  onChange={() => setKeputusan("dijadwalkan")}
                />
                <RadioCard
                  name="keputusan"
                  value="tidak_dibahas"
                  judul="Tidak dibahas"
                  keterangan="DPR tidak membahas, wajib disertai alasan."
                  checked={keputusan === "tidak_dibahas"}
                  onChange={() => setKeputusan("tidak_dibahas")}
                />
              </div>
            </fieldset>
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              {keputusan === "dijadwalkan" && (
                <Input
                  label="Tanggal pembahasan"
                  name="tanggal"
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  error={galat.tanggal}
                  bantuan="Sesuai jadwal resmi DPR (WIB)."
                />
              )}
              <Input
                label={keputusan === "dijadwalkan" ? "Alat kelengkapan DPR" : "Alat kelengkapan DPR (opsional)"}
                name="alat_kelengkapan"
                placeholder="Misalnya Komisi IX"
                maxLength={120}
                value={alat}
                onChange={(e) => setAlat(e.target.value)}
                error={galat.alat_kelengkapan}
                bantuan="Komisi atau badan DPR yang membahas."
              />
            </div>
            {keputusan === "tidak_dibahas" && (
              <Textarea
                label="Alasan tidak dibahas"
                name="alasan"
                rows={5}
                maxLength={1000}
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                error={galat.alasan}
                bantuan="Ditampilkan di linimasa petisi. 10 sampai 1.000 karakter."
              />
            )}
            <Textarea
              label="Catatan (opsional)"
              name="catatan"
              rows={4}
              maxLength={1000}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              error={galat.catatan}
              bantuan="Ditampilkan di linimasa petisi."
            />
            <Input
              label="Tautan hasil pembahasan"
              name="tautan"
              placeholder="https://"
              disabled
              bantuan="Dapat diisi setelah tanggal pembahasan lewat."
            />
          </>
        ) : (
          <>
            {tanggalPembahasan && (
              <div className="flex items-start gap-2.5 rounded-md bg-subtle p-4 text-body-s text-fg-secondary [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
                <CalendarClock aria-hidden />
                <div className="flex flex-col gap-1">
                  <p>
                    Dijadwalkan dibahas {alatKelengkapan ? `di ${alatKelengkapan}` : "DPR"} pada{" "}
                    {formatTanggalPanjang(tanggalPembahasan, { hari: true })}.
                  </p>
                  {catatanDpr && <p className="text-fg">{catatanDpr}</p>}
                </div>
              </div>
            )}
            <Input
              label="Tautan hasil pembahasan"
              name="tautan"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={tautan}
              onChange={(e) => setTautan(e.target.value)}
              error={galat.tautan}
              disabled={!bolehHasil}
              bantuan={
                bolehHasil
                  ? "Tautan resmi risalah atau hasil rapat DPR. Status petisi menjadi Selesai."
                  : "Dapat diisi setelah tanggal pembahasan lewat."
              }
            />
          </>
        )}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="l" loading={memuat} disabled={mode === "hasil" && !bolehHasil}>
          {mode === "keputusan" ? "Simpan tahap DPR" : "Simpan hasil DPR"}
        </Button>
        <Button href={`/instansi/petisi/${id}`} size="l" variant="ghost">
          Batal
        </Button>
      </div>
    </form>
  );
}
