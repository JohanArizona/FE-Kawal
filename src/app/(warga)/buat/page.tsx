import { Suspense } from "react";
import { X } from "lucide-react";
import { ALASAN_TOLAK } from "@/components/buat/alasan";
import { FormBuatPetisi } from "@/components/buat/FormBuatPetisi";
import { KerangkaForm } from "@/components/akun/Memuat";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export const metadata = { title: "Buat petisi" };

const LANGKAH = [
  "Kumpulkan 5 pendukung awal dalam 30 hari lewat tautan pribadi.",
  "Admin memeriksa petisi terhadap aturan pemuatan.",
  "Petisi tayang 6 bulan. Di 10.000 dukungan instansi wajib menjawab.",
];

/** SCR-W08 · Form Buat Petisi. */
export default async function Page() {
  const api = await apiServer();
  const [kategori, instansi] = await Promise.all([
    api.GET("/api/v1/categories").then(unwrap),
    api.GET("/api/v1/agencies").then(unwrap),
  ]);

  return (
    <div className="bg-subtle">
      <div className="kontainer flex flex-col gap-2.5 pt-12 pb-10 max-sm:gap-2 max-sm:pt-6 max-sm:pb-5">
        <h1 className="text-h1 max-sm:text-m-h1">Buat petisi</h1>
        <p className="text-body-l text-fg-secondary max-sm:text-body-m">
          <span className="sm:hidden">Satu tuntutan yang jelas untuk satu instansi pusat.</span>
          <span className="max-sm:hidden">
            Sampaikan satu tuntutan yang jelas kepada satu instansi pemerintah pusat.
          </span>
        </p>
      </div>

      <div className="kontainer flex items-start gap-[126px] pb-[120px] max-xl:gap-12 max-lg:flex-col max-sm:pb-12">
        <div className="w-full min-w-0 flex-1">
          <Suspense fallback={<KerangkaForm baris={5} />}>
            <FormBuatPetisi
              kategori={kategori.data.map((k) => ({ value: k.kode, label: k.nama }))}
              instansi={instansi.data.map((i) => ({ value: i.kode, label: i.nama }))}
            />
          </Suspense>
        </div>

        <aside className="flex w-[384px] shrink-0 flex-col gap-6 max-lg:w-full max-sm:hidden">
          <section className="flex flex-col gap-3.5 rounded-lg bg-white p-6">
            <h2 className="text-label-m text-fg">Petisi akan ditolak bila</h2>
            <ul className="flex flex-col gap-3.5">
              {Object.values(ALASAN_TOLAK).map((a) => (
                <li key={a} className="flex items-start gap-2.5 text-body-s text-fg-secondary">
                  <X className="mt-1 size-3.5 shrink-0 stroke-[1.75]" aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
          </section>
          <section className="flex flex-col gap-4 rounded-lg bg-white p-6">
            <h2 className="text-label-m text-fg">Setelah dikirim</h2>
            <ol className="flex flex-col gap-4">
              {LANGKAH.map((l, i) => (
                <li key={l} className="flex items-start gap-3 text-body-s text-fg-secondary">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-inverse text-label-s text-white">
                    {i + 1}
                  </span>
                  {l}
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
