"use client";

import { useState } from "react";
import { ListFilter } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, Modal } from "@/components/ui";

/**
 * MOD-09 Modal Saring dan Urutkan. Generik: halaman memberi daftar grup, modal mengembalikan nilai
 * lewat onTerapkan, lalu halaman menulis nilai itu ke URL. Di seluler tampil sebagai bottom sheet.
 * Dipakai di G02 dan G05 (FE 1) serta A04 dan A06 (FE 2).
 *
 *   <ModalSaring
 *     open={buka} onClose={() => setBuka(false)}
 *     grup={[
 *       { nama: "Kategori", kunci: "category", semua: "Semua", opsi: [{ value: "pendidikan", label: "Pendidikan" }] },
 *       { nama: "Urutkan", kunci: "sort", opsi: [{ value: "newest", label: "Terbaru" }, ...] },
 *     ]}
 *     nilai={{ category: "", sort: "newest" }}
 *     onTerapkan={(n) => router.push(ubahQuery("/petisi", {}, n))}
 *   />
 *
 * Nilai "" berarti tanpa filter (chip "Semua"). Grup tanpa `semua` wajib bernilai: Atur ulang
 * memilih opsi pertamanya.
 */
export type GrupSaring = {
  nama: string;
  kunci: string;
  opsi: { value: string; label: string }[];
  /** Label chip tanpa filter, misalnya "Semua" atau "Semua instansi". Kosongkan untuk grup wajib (Urutkan). */
  semua?: string;
};

export function ModalSaring({
  open,
  onClose,
  grup,
  nilai,
  onTerapkan,
  judul = "Saring dan urutkan",
  deskripsi = "Pilih kategori, instansi, status, dan urutan petisi yang ingin ditampilkan.",
}: {
  open: boolean;
  onClose: () => void;
  grup: GrupSaring[];
  nilai: Record<string, string>;
  onTerapkan: (nilai: Record<string, string>) => void;
  judul?: string;
  deskripsi?: string;
}) {
  // Isi dipasang ulang setiap kali modal dibuka, jadi draf selalu mulai dari `nilai` dan perubahan yang tidak diterapkan terbuang.
  if (!open) return null;
  return <Isi {...{ onClose, grup, nilai, onTerapkan, judul, deskripsi }} />;
}

function Isi({
  onClose,
  grup,
  nilai,
  onTerapkan,
  judul,
  deskripsi,
}: {
  onClose: () => void;
  grup: GrupSaring[];
  nilai: Record<string, string>;
  onTerapkan: (nilai: Record<string, string>) => void;
  judul: string;
  deskripsi: string;
}) {
  const awal = (g: GrupSaring) => (g.semua !== undefined ? "" : (g.opsi[0]?.value ?? ""));
  const [draf, setDraf] = useState<Record<string, string>>(() =>
    Object.fromEntries(grup.map((g) => [g.kunci, nilai[g.kunci] ?? awal(g)])),
  );

  return (
    <Modal
      open
      onClose={onClose}
      judul={judul}
      deskripsi={deskripsi}
      ikon={<ListFilter />}
      ikonDesktopSaja
      className="sm:max-w-[560px]"
    >
      <div className="-mx-1 flex max-h-[55dvh] flex-col gap-5 overflow-y-auto px-1 sm:max-h-[60dvh]">
        {grup.map((g) => {
          const pilihan = g.semua !== undefined ? [{ value: "", label: g.semua }, ...g.opsi] : g.opsi;
          return (
            <fieldset key={g.kunci} className="flex flex-col gap-3">
              <legend className="mb-3 text-label-m text-fg">{g.nama}</legend>
              <div role="radiogroup" aria-label={g.nama} className="flex flex-wrap gap-2">
                {pilihan.map((o) => {
                  const aktif = (draf[g.kunci] ?? "") === o.value;
                  return (
                    <button
                      key={o.value || "semua"}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      onClick={() => setDraf((d) => ({ ...d, [g.kunci]: o.value }))}
                      className={cn(
                        "inline-flex h-9 items-center rounded-full px-3.5 text-label-s transition-colors",
                        aktif
                          ? "bg-inverse text-white"
                          : "border border-line-strong bg-white text-fg hover:border-fg-tertiary",
                      )}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          size="l"
          variant="outline"
          onClick={() => setDraf(Object.fromEntries(grup.map((g) => [g.kunci, awal(g)])))}
        >
          Atur ulang
        </Button>
        <Button
          size="l"
          onClick={() => {
            onTerapkan(draf);
            onClose();
          }}
        >
          Terapkan
        </Button>
      </div>
    </Modal>
  );
}
