"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, MessageCircle, MessagesSquare } from "lucide-react";
import { Avatar, Button, Modal, RadioCard, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { ModalAjakanMasuk } from "@/components/petisi/ModalAjakanMasuk";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka } from "@/lib/format";
import { ItemKomentar, type AksiKomentar, type Komentar } from "./ItemKomentar";
import { KotakKomentar } from "./KotakKomentar";

type S = components["schemas"];
type Utama = S["KomentarUtamaDto"];
type Profil = S["ProfilDto"];

const ALASAN_LAPOR = [
  { value: "sara_kebencian", label: "Ujaran kebencian atau SARA" },
  { value: "fitnah_hoaks", label: "Fitnah atau informasi bohong" },
  { value: "spam_promosi", label: "Spam atau promosi" },
  { value: "data_pribadi", label: "Membuka data pribadi orang lain" },
  { value: "di_luar_topik", label: "Di luar topik petisi" },
];

/** Status yang tidak punya diskusi sama sekali, dan yang diskusinya hanya baca. */
const TANPA_DISKUSI = new Set(["draf", "menunggu_pemeriksaan"]);
const HANYA_BACA = new Set(["ditutup", "ditolak"]);

/** Pesan galat tulis/ubah komentar yang ditampilkan di bawah kotak. */
function pesanTulis(e: ApiError) {
  switch (e.kode) {
    case "KOMENTAR_BATAS_LAJU":
      return "Anda sudah mengirim 10 komentar dalam satu jam terakhir. Coba lagi nanti.";
    case "KOMENTAR_PANJANG_SALAH":
      return "Komentar harus 5 sampai 1.000 karakter.";
    case "KOMENTAR_BATAS_UBAH":
      return "Komentar hanya dapat diubah dalam 15 menit setelah dikirim.";
    case "BUKAN_PENULIS":
      return "Hanya penulis yang dapat mengubah atau menghapus komentar ini.";
    case "DISKUSI_DITUTUP":
      return "Diskusi ditutup karena petisi ini sudah tidak menerima dukungan.";
    default:
      return null;
  }
}

function Kerangka() {
  return (
    <div aria-busy="true" aria-label="Memuat diskusi" className="flex flex-col gap-6">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex gap-3">
          <span className="size-9 shrink-0 animate-pulse rounded-full bg-muted" />
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-40 animate-pulse rounded-sm bg-muted" />
            <span className="h-12 w-full animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Diskusi Warga di Detail Petisi (kontrak antar pemilik: `<Diskusi nomor status profil jumlahAwal />`).
 * Guest melihat diskusi dan kartu "Ikut berdiskusi"; aksi apa pun membuka MOD-01.
 * Petisi ditutup/ditolak: hanya baca. Draf/menunggu pemeriksaan: tidak dirender.
 */
export function Diskusi({
  nomor,
  status,
  profil,
  jumlahAwal,
}: {
  nomor: string;
  status: string;
  profil: Profil | null;
  jumlahAwal?: number;
}) {
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [urut, setUrut] = useState<"top" | "newest">("top");
  const [daftar, setDaftar] = useState<Utama[] | null>(null);
  const [halaman, setHalaman] = useState(1);
  const [adaLagi, setAdaLagi] = useState(false);
  const [jumlah, setJumlah] = useState(jumlahAwal ?? 0);
  const [hanyaBaca, setHanyaBaca] = useState(HANYA_BACA.has(status));
  const [memuat, setMemuat] = useState(false);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [galatTulis, setGalatTulis] = useState<string | null>(null);
  const [galatBalas, setGalatBalas] = useState<string | null>(null);
  const [membalas, setMembalas] = useState<string | null>(null);
  const [tertutup, setTertutup] = useState<Set<string>>(new Set());
  const [ajakMasuk, setAjakMasuk] = useState(false);
  const [lapor, setLapor] = useState<Komentar | null>(null);
  const [alasanLapor, setAlasanLapor] = useState("");
  const [melapor, setMelapor] = useState(false);

  const warga = profil?.peran === "warga";
  const tanpa = TANPA_DISKUSI.has(status);

  const ambil = useCallback(
    async (sort: "top" | "newest", page: number) =>
      unwrap(
        await api.GET("/api/v1/petitions/{number}/comments", {
          params: { path: { number: nomor }, query: { sort, page } },
        }),
      ),
    [nomor],
  );

  const terapkan = useCallback((res: S["HalamanDiskusiDto"], page: number) => {
    setDaftar((d) => (page === 1 || !d ? res.data : [...d, ...res.data]));
    setHalaman(page);
    setAdaLagi(res.meta.halaman * res.meta.ukuran < res.meta.total);
    setJumlah(res.jumlah_komentar);
    setHanyaBaca(res.keadaan_diskusi === "hanya_baca");
  }, []);

  // Halaman pertama dimuat ulang setiap urutan berganti. State hanya diubah di callback async.
  useEffect(() => {
    if (tanpa) return;
    let batal = false;
    ambil(urut, 1)
      .then((res) => !batal && terapkan(res, 1))
      .catch(() => !batal && setGagalMuat(true));
    return () => {
      batal = true;
    };
  }, [ambil, terapkan, urut, tanpa]);

  async function muat(sort: "top" | "newest", page: number) {
    setMemuat(true);
    setGagalMuat(false);
    try {
      terapkan(await ambil(sort, page), page);
    } catch {
      setGagalMuat(true);
    } finally {
      setMemuat(false);
    }
  }

  function gantiUrut(v: "top" | "newest") {
    if (v === urut) return;
    setDaftar(null);
    setUrut(v);
  }

  if (tanpa) return null;

  const perbarui = (id: string, fn: (k: Komentar) => Komentar) =>
    setDaftar(
      (d) =>
        d?.map((u) =>
          u.id === id
            ? { ...u, ...fn(u) }
            : { ...u, cuplikan_balasan: u.cuplikan_balasan.map((b) => (b.id === id ? fn(b) : b)) },
        ) ?? null,
    );

  const aksi: AksiKomentar = {
    bisaAksi: warga,
    hanyaBaca,
    mintaMasuk: () => setAjakMasuk(true),
    async bermanfaat(k) {
      const nyala = !k.sudah_bermanfaat;
      perbarui(k.id, (x) => ({
        ...x,
        sudah_bermanfaat: nyala,
        jumlah_bermanfaat: x.jumlah_bermanfaat + (nyala ? 1 : -1),
      }));
      try {
        const opsi = { params: { path: { id: k.id } } };
        const hasil = unwrap(
          nyala
            ? await api.PUT("/api/v1/comments/{id}/helpful", opsi)
            : await api.DELETE("/api/v1/comments/{id}/helpful", opsi),
        );
        perbarui(k.id, (x) => ({ ...x, ...hasil }));
      } catch (e) {
        perbarui(k.id, (x) => ({
          ...x,
          sudah_bermanfaat: k.sudah_bermanfaat,
          jumlah_bermanfaat: k.jumlah_bermanfaat,
        }));
        galatUmum(e);
      }
    },
    laporkan(k) {
      setAlasanLapor("");
      setLapor(k);
    },
    async ubah(k, isi) {
      try {
        const hasil = unwrap(
          await api.PATCH("/api/v1/comments/{id}", { params: { path: { id: k.id } }, body: { isi } }),
        );
        perbarui(k.id, (x) => ({ ...x, ...hasil }));
        return null;
      } catch (e) {
        if (e instanceof ApiError) {
          if (e.kode === "KOMENTAR_BATAS_UBAH") perbarui(k.id, (x) => ({ ...x, dapat_diubah: false }));
          const p = pesanTulis(e);
          if (p) return p;
        }
        galatUmum(e);
        return "Komentar belum tersimpan.";
      }
    },
    async hapus(k) {
      try {
        unwrap(await api.DELETE("/api/v1/comments/{id}", { params: { path: { id: k.id } } }));
        perbarui(k.id, (x) => ({
          ...x,
          status: "dihapus",
          isi: null,
          keterangan: "Komentar ini telah dihapus penulis.",
        }));
        setJumlah((j) => Math.max(0, j - 1));
        toast("Komentar dihapus");
        return true;
      } catch (e) {
        if (e instanceof ApiError && pesanTulis(e)) toast(pesanTulis(e)!, "error");
        else galatUmum(e);
        return false;
      }
    },
  };

  async function tulis(isi: string, labelPendukung: boolean, indukId?: string) {
    const setGalat = indukId ? setGalatBalas : setGalatTulis;
    setGalat(null);
    try {
      const baru = unwrap(
        await api.POST("/api/v1/petitions/{number}/comments", {
          params: { path: { number: nomor } },
          body: { isi, induk_id: indukId ?? null, tampilkan_label_pendukung: labelPendukung },
        }),
      );
      setJumlah((j) => j + 1);
      if (indukId) {
        setDaftar(
          (d) =>
            d?.map((u) =>
              u.id === indukId
                ? {
                    ...u,
                    jumlah_balasan: u.jumlah_balasan + 1,
                    cuplikan_balasan: [...u.cuplikan_balasan, baru],
                  }
                : u,
            ) ?? null,
        );
        setMembalas(null);
        setTertutup((s) => {
          const n = new Set(s);
          n.delete(indukId);
          return n;
        });
      } else {
        setDaftar((d) => [{ ...baru, jumlah_balasan: 0, cuplikan_balasan: [] }, ...(d ?? [])]);
      }
      toast("Komentar terkirim");
      return true;
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.kode === "DISKUSI_DITUTUP") setHanyaBaca(true);
        const p = pesanTulis(e);
        if (p) {
          setGalat(p);
          return false;
        }
      }
      galatUmum(e);
      return false;
    }
  }

  async function semuaBalasan(u: Utama) {
    try {
      const res = unwrap(await api.GET("/api/v1/comments/{id}/replies", { params: { path: { id: u.id } } }));
      setDaftar((d) => d?.map((x) => (x.id === u.id ? { ...x, cuplikan_balasan: res.data } : x)) ?? null);
    } catch (e) {
      galatUmum(e);
    }
  }

  async function kirimLaporan() {
    if (!lapor || !alasanLapor) return;
    setMelapor(true);
    try {
      const hasil = unwrap(
        await api.POST("/api/v1/comments/{id}/reports", {
          params: { path: { id: lapor.id } },
          body: { alasan: alasanLapor },
        }),
      );
      perbarui(lapor.id, (x) => ({
        ...x,
        sudah_dilaporkan: true,
        status: hasil.status_komentar,
        ...(hasil.status_komentar !== "tampil"
          ? { isi: null, keterangan: "Komentar ini disembunyikan sementara dan sedang ditinjau Admin." }
          : {}),
      }));
      toast("Laporan terkirim. Terima kasih sudah menjaga diskusi.");
      setLapor(null);
    } catch (e) {
      if (e instanceof ApiError && e.kode === "LAPORAN_GANDA") {
        perbarui(lapor.id, (x) => ({ ...x, sudah_dilaporkan: true }));
        toast("Anda sudah melaporkan komentar ini.", "info");
        setLapor(null);
      } else galatUmum(e);
    } finally {
      setMelapor(false);
    }
  }

  const lanjut = `/petisi/${nomor}#diskusi`;

  return (
    <section id="diskusi" aria-labelledby="judul-diskusi" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="judul-diskusi" className="flex items-baseline gap-2.5">
            <span className="text-h2 max-sm:text-h3">Diskusi warga</span>
            <span className="text-body-s text-fg-tertiary">{formatAngka(jumlah)} komentar</span>
          </h2>
          <div role="group" aria-label="Urutkan komentar" className="flex rounded-full bg-subtle p-1">
            {(
              [
                ["top", "Teratas"],
                ["newest", "Terbaru"],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                type="button"
                aria-pressed={urut === v}
                onClick={() => gantiUrut(v)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-label-s transition-colors",
                  urut === v ? "bg-white text-fg shadow-float" : "text-fg-secondary hover:text-fg",
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <p className="text-body-s text-fg-secondary">
          Diskusi tidak memengaruhi jumlah dukungan atau status petisi. Komentar tampil dengan nama depan,
          inisial, dan provinsi.
        </p>
      </div>

      {hanyaBaca ? (
        <p className="rounded-md bg-subtle px-4 py-3.5 text-body-s text-fg-secondary">
          Diskusi ditutup karena petisi ini sudah tidak menerima dukungan.
        </p>
      ) : warga ? (
        <div className="flex gap-3">
          <Avatar nama={profil!.nama} className="max-sm:hidden" />
          <div className="min-w-0 flex-1">
            <KotakKomentar
              placeholder="Tulis pendapat Anda tentang petisi ini..."
              labelKirim="Kirim komentar"
              denganLabelPendukung
              galat={galatTulis}
              onKirim={(isi, label) => tulis(isi, label)}
            />
          </div>
        </div>
      ) : !profil ? (
        <div className="flex items-center gap-4 rounded-lg border border-line p-5 max-sm:flex-col max-sm:items-start">
          <MessageCircle className="size-5 shrink-0 stroke-[1.75] text-fg" aria-hidden />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-label-m text-fg">Ikut berdiskusi</p>
            <p className="text-body-s text-fg-secondary">Hanya warga terverifikasi yang dapat berkomentar.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="dark" href={`/masuk?lanjut=${encodeURIComponent(lanjut)}`}>
              Masuk
            </Button>
            <Button variant="outline" href={`/daftar?lanjut=${encodeURIComponent(lanjut)}`}>
              Daftar
            </Button>
          </div>
        </div>
      ) : null}

      {daftar === null ? (
        gagalMuat ? (
          <div className="flex flex-col items-start gap-3 rounded-md bg-subtle p-4">
            <p className="text-body-s text-fg-secondary">Diskusi gagal dimuat.</p>
            <Button variant="outline" onClick={() => muat(urut, 1)}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <Kerangka />
        )
      ) : daftar.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-subtle text-fg-tertiary">
            <MessagesSquare className="size-6 stroke-[1.75]" aria-hidden />
          </span>
          <p className="text-body-m text-fg-secondary">
            Belum ada diskusi. Jadilah yang pertama menyampaikan pendapat.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-6">
          {daftar.map((u) => {
            const sembunyi = tertutup.has(u.id);
            const kurang = u.jumlah_balasan - u.cuplikan_balasan.length;
            return (
              <li key={u.id} className="flex flex-col gap-4">
                <ItemKomentar
                  k={u}
                  aksi={aksi}
                  onBalas={() => {
                    setGalatBalas(null);
                    setMembalas(membalas === u.id ? null : u.id);
                  }}
                />
                {membalas === u.id && (
                  <div className="pl-12 max-sm:pl-0">
                    <KotakKomentar
                      placeholder={`Tulis balasan untuk ${u.penulis_nama}...`}
                      labelKirim="Kirim balasan"
                      autoFocus
                      galat={galatBalas}
                      onBatal={() => setMembalas(null)}
                      onKirim={(isi) => tulis(isi, false, u.id)}
                    />
                  </div>
                )}
                {u.jumlah_balasan > 0 && (
                  <div className="flex flex-col gap-4 pl-12 max-sm:pl-6">
                    <button
                      type="button"
                      aria-expanded={!sembunyi}
                      onClick={() =>
                        setTertutup((s) => {
                          const n = new Set(s);
                          if (sembunyi) n.delete(u.id);
                          else n.add(u.id);
                          return n;
                        })
                      }
                      className="inline-flex items-center gap-1.5 self-start text-label-s text-brand hover:underline [&_svg]:size-4"
                    >
                      {sembunyi ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
                      {sembunyi ? "Tampilkan" : "Sembunyikan"} {u.jumlah_balasan} balasan
                    </button>
                    {!sembunyi && (
                      <>
                        <ul className="flex flex-col gap-4">
                          {u.cuplikan_balasan.map((b) => (
                            <li key={b.id}>
                              <ItemKomentar k={b} aksi={aksi} balasan />
                            </li>
                          ))}
                        </ul>
                        {kurang > 0 && (
                          <button
                            type="button"
                            onClick={() => semuaBalasan(u)}
                            className="self-start text-label-s text-brand hover:underline"
                          >
                            Tampilkan {kurang} balasan lainnya
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {adaLagi && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => muat(urut, halaman + 1)} loading={memuat}>
            Muat 20 komentar lagi
          </Button>
        </div>
      )}

      <ModalAjakanMasuk
        open={ajakMasuk}
        onClose={() => setAjakMasuk(false)}
        lanjut={lanjut}
        judul="Masuk untuk berdiskusi"
        deskripsi="Hanya warga terverifikasi yang dapat berkomentar, menandai bermanfaat, atau melaporkan komentar."
      />

      <Modal
        open={!!lapor}
        onClose={() => !melapor && setLapor(null)}
        judul="Laporkan komentar"
        deskripsi="Laporan bersifat anonim. Komentar disembunyikan otomatis setelah dilaporkan 3 warga, lalu ditinjau Admin."
        aksi={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="l" onClick={() => setLapor(null)} disabled={melapor}>
              Batal
            </Button>
            <Button size="l" onClick={kirimLaporan} loading={melapor} disabled={!alasanLapor}>
              Kirim laporan
            </Button>
          </div>
        }
      >
        {lapor && (
          <div className="flex flex-col gap-1 rounded-md bg-subtle p-3.5">
            <p className="text-label-s text-fg">
              {lapor.penulis_nama} · {lapor.penulis_provinsi}
            </p>
            <p className="line-clamp-3 text-body-s text-fg-secondary">“{lapor.isi}”</p>
          </div>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Alasan laporan</legend>
          {ALASAN_LAPOR.map((a) => (
            <RadioCard
              key={a.value}
              name="alasan_lapor"
              value={a.value}
              judul={a.label}
              checked={alasanLapor === a.value}
              onChange={() => setAlasanLapor(a.value)}
              className="p-3"
            />
          ))}
        </fieldset>
      </Modal>
    </section>
  );
}
