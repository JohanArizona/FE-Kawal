"use client";

/**
 * Placeholder kecil untuk komponen milik FE 2 di Detail Petisi. Posisi dan props sudah sesuai
 * kontrak di docs/PEMBAGIAN.md bagian 6, jadi begitu komponen FE 2 masuk cukup ganti impornya.
 *
 * TODO(FE 2): ganti
 *  - DukungSementara  -> <TombolDukung petisi profil block /> (src/components/petisi/TombolDukung.tsx, MOD-01/MOD-02)
 *  - AsistenSementara -> <TombolAsisten petisi varian="tombol" /> (src/components/asisten/TombolAsisten.tsx, OVL-03)
 *  - DiskusiSementara -> <Diskusi nomor status profil jumlahAwal /> (src/components/petisi/diskusi/Diskusi.tsx)
 */
import { Lock, MessageCircle, Sparkles } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { Button, useToast } from "@/components/ui";

type Detail = components["schemas"]["DetailPetisiDto"];
type Profil = components["schemas"]["ProfilDto"];

export function DukungSementara({
  petisi,
  profil,
}: {
  petisi: Detail;
  profil: Profil | null;
  block?: boolean;
}) {
  const toast = useToast();
  if (!profil) {
    // Sementara MOD-01 belum ada: Guest diarahkan ke Masuk lalu kembali ke petisi ini.
    return (
      <Button href={`/masuk?lanjut=${encodeURIComponent(`/petisi/${petisi.nomor}`)}`} size="l" block>
        Dukung petisi ini
      </Button>
    );
  }
  return (
    <Button size="l" block onClick={() => toast("Fitur dukung sedang disiapkan. Coba lagi nanti.", "info")}>
      Dukung petisi ini
    </Button>
  );
}

export function AsistenSementara({
  petisi,
}: {
  petisi: Pick<Detail, "nomor" | "judul" | "contoh_pertanyaan">;
}) {
  const toast = useToast();
  return (
    <button
      type="button"
      id="asisten"
      onClick={() => toast(`Asisten Petisi untuk "${petisi.judul}" sedang disiapkan.`, "info")}
      className="fixed right-4 bottom-6 z-30 inline-flex h-12 items-center gap-2.5 rounded-full bg-inverse px-5 text-label-m text-white shadow-float transition-colors hover:bg-navy-700 lg:right-8 [&_svg]:size-5 [&_svg]:stroke-[1.75]"
    >
      <Sparkles aria-hidden />
      <span className="sm:hidden">Tanya Asisten</span>
      <span className="hidden sm:inline">Tanya Asisten Petisi</span>
    </button>
  );
}

export function DiskusiSementara({
  status,
  profil,
}: {
  nomor: string;
  status: string;
  profil: Profil | null;
}) {
  const tertutup = status === "ditolak";
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-s text-fg-tertiary">
        Diskusi tidak memengaruhi jumlah dukungan atau status petisi. Komentar tampil dengan nama depan,
        inisial, dan provinsi.
      </p>
      <div className="flex items-start gap-3 rounded-md bg-subtle p-4 [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
        {tertutup ? <Lock aria-hidden /> : <MessageCircle aria-hidden />}
        <p className="text-body-s text-fg-secondary">
          {tertutup
            ? "Diskusi ditutup karena petisi ditolak. Komentar sebelumnya tetap dapat dibaca."
            : profil
              ? "Diskusi warga sedang disiapkan."
              : "Ikut berdiskusi: hanya warga terverifikasi yang dapat berkomentar."}
        </p>
      </div>
    </div>
  );
}
