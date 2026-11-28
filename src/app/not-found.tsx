import { SearchX } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="isi" className="flex min-h-dvh items-center justify-center">
      <EmptyState
        ikon={<SearchX />}
        judul="Halaman tidak ditemukan"
        keterangan="Tautan mungkin salah ketik atau halamannya sudah dipindah."
        aksi={<Button href="/">Kembali ke beranda</Button>}
      />
    </main>
  );
}
