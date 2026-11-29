"use client";

import { AlertTriangle } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";
import { ApiError } from "@/lib/api/errors";

/**
 * Isi error.tsx untuk area FE 2. Menampilkan kode permintaan bila galat berasal dari API,
 * supaya bisa dilaporkan ke tim backend.
 */
export function HalamanGalat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const kode = error instanceof ApiError ? error.idPermintaan : error.digest;
  return (
    <div className="kontainer py-16">
      <div className="rounded-lg bg-white">
        <EmptyState
          ikon={<AlertTriangle />}
          judul="Halaman gagal dimuat"
          keterangan={`Terjadi kesalahan. Coba lagi.${kode ? ` Kode ${kode}.` : ""}`}
          aksi={
            <Button variant="outline" onClick={reset}>
              Coba lagi
            </Button>
          }
        />
      </div>
    </div>
  );
}
