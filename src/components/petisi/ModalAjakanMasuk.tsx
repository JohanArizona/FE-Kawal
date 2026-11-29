"use client";

import { UserRound } from "lucide-react";
import { Button, Modal } from "@/components/ui";

/**
 * MOD-01 · Modal Ajakan Masuk. Dipakai TombolDukung (FE 2) dan tombol Buat petisi Guest (FE 1).
 * Masuk dan Daftar membawa `?lanjut=` supaya pengguna kembali ke halaman asal setelah masuk.
 *
 *   <ModalAjakanMasuk open={buka} onClose={() => setBuka(false)} lanjut="/petisi/KWL-2026-000412" />
 *   <ModalAjakanMasuk open={buka} onClose={tutup} lanjut="/buat" judul="Masuk untuk membuat petisi"
 *                     deskripsi="Petisi hanya bisa dibuat oleh warga terverifikasi." />
 */
export function ModalAjakanMasuk({
  open,
  onClose,
  lanjut,
  judul = "Masuk untuk mendukung",
  deskripsi = "Dukungan harus berasal dari warga terverifikasi. Masuk atau daftar dengan KTP-el, lalu Anda kembali ke petisi ini.",
}: {
  open: boolean;
  onClose: () => void;
  lanjut: string;
  judul?: string;
  deskripsi?: string;
}) {
  const q = `?lanjut=${encodeURIComponent(lanjut)}`;
  return (
    <Modal
      open={open}
      onClose={onClose}
      ikon={<UserRound />}
      judul={judul}
      deskripsi={deskripsi}
      aksi={
        <>
          <Button size="l" block href={`/masuk${q}`}>
            Masuk
          </Button>
          <Button size="l" block variant="outline" href={`/daftar${q}`}>
            Daftar dengan KTP-el
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="self-center rounded-sm px-2 py-1 text-label-s text-fg-secondary hover:text-fg"
          >
            Nanti saja
          </button>
        </>
      }
    />
  );
}
