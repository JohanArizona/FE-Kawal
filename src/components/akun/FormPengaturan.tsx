"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Toggle, useToast } from "@/components/ui";
import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";
import { useGalatUmum } from "./galat";

type S = components["schemas"];
type Kunci = keyof S["PengaturanNotifikasiDto"];

const EMAIL: { kunci: Kunci; judul: string; keterangan: string }[] = [
  {
    kunci: "email_petisi_saya",
    judul: "Kabar petisi yang saya buat",
    keterangan: "Hasil pemeriksaan, pendukung awal, dan perubahan status.",
  },
  {
    kunci: "email_petisi_didukung",
    judul: "Kabar petisi yang saya dukung",
    keterangan: "Tanggapan resmi, ambang 10.000, dan tahap DPR.",
  },
  {
    kunci: "email_ringkasan_mingguan",
    judul: "Ringkasan mingguan",
    keterangan: "Petisi populer dan petisi yang segera ditutup.",
  },
  {
    kunci: "email_balasan_komentar",
    judul: "Balasan komentar",
    keterangan: "Kabar saat ada warga membalas komentar Anda di diskusi petisi.",
  },
];

function Baris({
  judul,
  keterangan,
  checked,
  onChange,
}: {
  judul: string;
  keterangan?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line px-5 py-4 last:border-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className={keterangan ? "text-label-s text-fg" : "text-body-s text-fg"}>{judul}</span>
        {keterangan && <span className="text-body-s text-fg-secondary">{keterangan}</span>}
      </div>
      <Toggle label={judul} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </div>
  );
}

/**
 * SCR-W13 · Pengaturan Notifikasi. Sakelar email (PUT /me/settings) dan kabar per petisi yang didukung
 * (PATCH /me/supports/{petition_id} hanya untuk yang berubah). Disimpan sekaligus lewat tombol Simpan.
 */
export function FormPengaturan({
  awal,
  dukungan,
}: {
  awal: S["PengaturanNotifikasiDto"];
  dukungan: S["ButirDukunganSayaDto"][];
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [email, setEmail] = useState(awal);
  const [kabar, setKabar] = useState(() =>
    Object.fromEntries(dukungan.map((d) => [d.petisi_id, d.terima_kabar])),
  );
  const [menyimpan, setMenyimpan] = useState(false);

  async function simpan() {
    setMenyimpan(true);
    try {
      const berubah = dukungan.filter((d) => kabar[d.petisi_id] !== d.terima_kabar);
      await Promise.all([
        api.PUT("/api/v1/me/settings", { body: email }).then(unwrap),
        ...berubah.map((d) =>
          api
            .PATCH("/api/v1/me/supports/{petition_id}", {
              params: { path: { petition_id: d.petisi_id } },
              body: { terima_kabar: kabar[d.petisi_id] },
            })
            .then(unwrap),
        ),
      ]);
      toast("Pengaturan notifikasi tersimpan.");
      router.refresh();
    } catch (e) {
      galatUmum(e);
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <>
      <section aria-label="Email notifikasi" className="overflow-hidden rounded-lg bg-white">
        {EMAIL.map((e) => (
          <Baris
            key={e.kunci}
            judul={e.judul}
            keterangan={e.keterangan}
            checked={email[e.kunci]}
            onChange={(v) => setEmail((s) => ({ ...s, [e.kunci]: v }))}
          />
        ))}
      </section>

      {dukungan.length > 0 && (
        <section aria-labelledby="kabar-per-petisi" className="overflow-hidden rounded-lg bg-white">
          <div className="flex flex-col gap-0.5 border-b border-line px-5 py-4">
            <h2 id="kabar-per-petisi" className="text-label-s text-fg">
              Kabar per petisi yang didukung
            </h2>
            <p className="text-body-s text-fg-secondary">
              Matikan bila tidak ingin menerima kabar dari petisi tertentu.
            </p>
          </div>
          {dukungan.map((d) => (
            <Baris
              key={d.petisi_id}
              judul={d.petisi.judul}
              checked={kabar[d.petisi_id]}
              onChange={(v) => setKabar((s) => ({ ...s, [d.petisi_id]: v }))}
            />
          ))}
        </section>
      )}

      <div>
        <Button size="l" onClick={simpan} loading={menyimpan} className="max-sm:w-full">
          Simpan
        </Button>
      </div>
    </>
  );
}
