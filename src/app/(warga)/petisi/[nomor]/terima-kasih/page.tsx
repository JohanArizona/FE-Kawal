import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { Progress } from "@/components/ui";
import { BagikanPetisi } from "@/components/buat/BagikanPetisi";
import { apiServer } from "@/lib/api/server";
import { ApiError, unwrap } from "@/lib/api/errors";
import { getProfil } from "@/lib/auth";
import { formatAngka, targetDukungan } from "@/lib/format";

export const metadata = { title: "Dukungan Tercatat" };

/**
 * SCR-W07 · Dukungan Tercatat.
 * Jumlah diambil dari `?jumlah=` (respons POST supports) karena angka publik boleh tertinggal 15 detik.
 */
export default async function Page({ params, searchParams }: PageProps<"/petisi/[nomor]/terima-kasih">) {
  const [{ nomor }, q, profil, api] = await Promise.all([params, searchParams, getProfil(), apiServer()]);

  let petisi;
  try {
    petisi = unwrap(await api.GET("/api/v1/petitions/{number}", { params: { path: { number: nomor } } }));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  const dariUrl = Number(typeof q.jumlah === "string" ? q.jumlah : NaN);
  const jumlah = Number.isInteger(dariUrl) && dariUrl > 0 ? dariUrl : petisi.jumlah_dukungan;
  const target = targetDukungan(jumlah);
  const kurang = Math.max(0, target - jumlah);
  const namaDepan = profil?.nama.split(" ")[0] ?? "";
  const pathPetisi = `/petisi/${petisi.nomor}`;

  return (
    <section className="bg-subtle">
      <div className="kontainer flex flex-col items-center gap-6 py-14 text-center sm:py-[88px]">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-success-subtle text-success sm:size-20">
          <Check className="size-7 stroke-[1.75] sm:size-8" aria-hidden />
        </span>
        <div className="flex max-w-[560px] flex-col gap-4">
          <h1 className="text-m-h1 sm:text-h1">Dukungan Anda tercatat</h1>
          <p className="text-body-m text-fg-secondary">
            Terima kasih{namaDepan && `, ${namaDepan}`}. Anda pendukung ke-{formatAngka(jumlah)} untuk petisi
            “{petisi.judul}”.
          </p>
        </div>

        <div className="flex w-full max-w-[488px] flex-col gap-3 rounded-lg bg-white p-4 text-left sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <p className="flex items-baseline gap-2">
              <span className="text-m-number text-fg sm:text-number-l">{formatAngka(jumlah)}</span>
              <span className="text-body-s text-fg-secondary max-sm:sr-only">dukungan</span>
            </p>
            <p className="pb-1 text-label-s text-brand">
              {kurang > 0
                ? `${formatAngka(kurang)} lagi menuju ${formatAngka(target)}`
                : `Target ${formatAngka(target)} tercapai`}
            </p>
          </div>
          <Progress
            value={jumlah}
            max={target}
            label={`${formatAngka(jumlah)} dari ${formatAngka(target)} dukungan`}
          />
        </div>

        <div className="flex w-full max-w-[488px] flex-col gap-4">
          {kurang > 0 && (
            <p className="text-body-s text-fg max-sm:hidden">
              Bagikan agar petisi ini cepat mencapai {formatAngka(target)} dukungan.
            </p>
          )}
          <BagikanPetisi
            path={pathPetisi}
            pesan={`Saya baru mendukung petisi "${petisi.judul}" di Kawal. Dukung juga:`}
          />
        </div>

        <Link
          href={pathPetisi}
          className="inline-flex items-center gap-1.5 rounded-sm text-label-s text-fg hover:underline"
        >
          <ChevronLeft className="size-4 stroke-[1.75]" aria-hidden />
          Kembali ke petisi
        </Link>
      </div>
    </section>
  );
}
