import Link from "next/link";
import { LinkIcon } from "lucide-react";
import { buttonClass, EmptyState } from "@/components/ui";
import { DukungAwal } from "@/components/buat/DukungAwal";
import { apiServer } from "@/lib/api/server";
import { ApiError, unwrap } from "@/lib/api/errors";

export const metadata = { title: "Dukungan awal", robots: { index: false } };

/** SCR-W14 · Dukungan Awal. Guest sudah diarahkan proxy ke /masuk dengan lanjut kembali ke sini. */
export default async function Page({ params }: PageProps<"/d/[token]">) {
  const { token } = await params;
  const api = await apiServer();

  let draf;
  try {
    draf = unwrap(await api.GET("/api/v1/petitions/drafts/{token}", { params: { path: { token } } }));
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 404) throw e;
  }

  return (
    <div className="bg-subtle">
      <div className="kontainer flex justify-center py-[72px] max-sm:py-8">
        <div className="w-full max-w-[588px]">
          {draf ? (
            <DukungAwal token={token} draf={draf} />
          ) : (
            <div className="rounded-lg bg-white">
              <EmptyState
                ikon={<LinkIcon />}
                judul="Tautan tidak berlaku"
                keterangan="Tautan dukungan awal ini salah, sudah kedaluwarsa, atau petisinya sudah tidak berstatus draf."
                aksi={
                  <Link href="/" className={buttonClass({ variant: "outline", size: "l" })}>
                    Ke Beranda
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
