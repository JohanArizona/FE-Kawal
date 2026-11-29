import { Suspense } from "react";
import { KartuStaf } from "@/components/layout/KartuStaf";
import { FormAktivasi } from "@/components/instansi/FormAktivasi";
import { GalatMuat, Skeleton } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { satu } from "@/lib/url";

export const metadata = { title: "Aktifkan akun petugas" };

/**
 * SCR-P01 Aktivasi Akun Petugas dari tautan undangan email (/instansi/aktivasi?token=...).
 * Token diperiksa dulu lewat GET /api/v1/staff/activate supaya nama dan instansi tampil terkunci.
 */
export default async function Page({ searchParams }: PageProps<"/instansi/aktivasi">) {
  const token = satu((await searchParams).token)?.trim() || null;
  return (
    <KartuStaf
      judul="Aktifkan akun petugas"
      deskripsi="Anda diundang Admin Kawal untuk menjawab petisi atas nama instansi. Buat kata sandi untuk mulai."
    >
      <Suspense key={token} fallback={<KerangkaAktivasi />}>
        <IsiAktivasi token={token} />
      </Suspense>
    </KartuStaf>
  );
}

async function IsiAktivasi({ token }: { token: string | null }) {
  if (!token) return <FormAktivasi token={null} undangan={null} />;
  let undangan;
  try {
    const api = await apiServer();
    undangan = unwrap(await api.GET("/api/v1/staff/activate", { params: { query: { token } } }));
  } catch (e) {
    if (e instanceof ApiError && e.kode === "TOKEN_TIDAK_SAH") undangan = null;
    else return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
  }
  return <FormAktivasi token={undangan ? token : null} undangan={undangan} />;
}

function KerangkaAktivasi() {
  return (
    <div aria-busy="true" aria-label="Memeriksa undangan" className="flex flex-col gap-5">
      {[0, 1, 2, 3].map((n) => (
        <div key={n} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-full rounded-full" />
    </div>
  );
}
