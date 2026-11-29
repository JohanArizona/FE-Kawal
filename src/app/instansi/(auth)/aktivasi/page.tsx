import { KartuStaf } from "@/components/layout/KartuStaf";
import { FormAktivasi } from "@/components/instansi/FormAktivasi";
import { satu } from "@/lib/url";

export const metadata = { title: "Aktifkan akun petugas" };

/** SCR-P01 Aktivasi Akun Petugas dari tautan undangan email (/instansi/aktivasi?token=...). */
export default async function Page({ searchParams }: PageProps<"/instansi/aktivasi">) {
  const token = satu((await searchParams).token)?.trim() || null;
  return (
    <KartuStaf
      judul="Aktifkan akun petugas"
      deskripsi="Anda diundang Admin Kawal untuk menjawab petisi atas nama instansi. Buat kata sandi untuk mulai."
    >
      <FormAktivasi token={token} />
    </KartuStaf>
  );
}
